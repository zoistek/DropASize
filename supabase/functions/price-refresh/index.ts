import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// DropASize price job (pg_cron every 30 min, x-cron-key from Vault). Small bounded batches:
// 1) link not-priced items to canonical products, 2) estimate prices for the country with the biggest backlog.
// Prices are AI ESTIMATES; the app labels them so. Admin prices are never overwritten (price_job_save).

const COUNTRY: Record<string, string> = { uk: "the United Kingdom", in: "India", us: "the United States", au: "Australia", nz: "New Zealand",
  ca: "Canada", ie: "Ireland", ae: "the United Arab Emirates", sg: "Singapore", za: "South Africa", ke: "Kenya", de: "Germany" };
const MODELS = ["gpt-5.5-mini", "gpt-5.4-mini", "gpt-5.1-mini", "gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini"];

async function ask(key: string, model: string, system: string, user: string): Promise<any> {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
  });
  if (!r.ok) throw new Error("OpenAI " + r.status + " " + (await r.text()).slice(0, 200));
  return JSON.parse((await r.json()).choices?.[0]?.message?.content || "{}");
}

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const ok = await admin.rpc("price_cron_ok", { k: req.headers.get("x-cron-key") || "" });
  if (ok.data !== true) return new Response("forbidden", { status: 403 });
  const key = Deno.env.get("OPENAI_API_KEY") || (await admin.rpc("get_openai_key")).data;
  if (!key) return new Response("no key", { status: 500 });
  let model = Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini";
  try {
    const d = await (await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${key}` } })).json();
    const ids = new Set((d.data || []).map((m: { id: string }) => m.id));
    model = Deno.env.get("OPENAI_MODEL") || MODELS.find((m) => ids.has(m)) || model;
  } catch { /* keep default */ }
  const out: Record<string, unknown> = { model };
  const t0 = Date.now();

  // 1) link
  const pend = await admin.rpc("price_job_pending", { n: 60 });
  const items: string[] = (pend.data || []).map((x: any) => typeof x === "string" ? x : x.price_job_pending).filter(Boolean);
  if (items.length) {
    const { data: prods } = await admin.from("price_products").select("name").limit(2000);
    try {
      const j = await ask(key, model,
        "You map grocery shopping items to canonical supermarket products. Return JSON {\"items\":[{\"item\":string,\"product\":string|null,\"unit\":string}]} with one entry per input item, item copied exactly. " +
        "product: short generic lowercase name of what a shopper buys raw (no brand, no cooking state: 'cooked basmati rice' -> 'basmati rice', 'avocado flesh' -> 'avocado'). " +
        "Reuse an existing product name when it is the same thing. unit: the typical pack it is sold in (e.g. '1kg bag', '4 pints', '400g tin', 'each', '6 pack'). " +
        "product null for things that are not bought in a grocery shop (e.g. water from the tap, ice).",
        "Existing products: " + JSON.stringify((prods || []).map((p: any) => p.name)) + "\nItems: " + JSON.stringify(items));
      const linked = await admin.rpc("price_job_link", { rows: Array.isArray(j.items) ? j.items : [] });
      out.linked = linked.data; if (linked.error) out.linkError = linked.error.message;
    } catch (e) { out.linkError = String(e); }
  }

  // 2) prices: up to 3 batches while time allows
  const saved: unknown[] = [];
  for (let b = 0; b < 3 && Date.now() - t0 < 80000; b++) {
    const st = (await admin.rpc("price_job_stale", { n: 40 })).data;
    if (!st || !Array.isArray(st.products) || !st.products.length) break;
    try {
      const j = await ask(key, model,
        "You estimate typical current regular shelf prices (no promotions, no loyalty prices) for grocery products. Return JSON {\"prices\":[{\"id\":number,\"p\":{\"<store>\":number}}]} " +
        "with a price for EVERY product at EVERY listed store, in the local currency as a plain number with 2 decimals, for the pack size given. " +
        "Keep the stores' real relative price levels (discounters cheapest, premium grocers dearest). Warehouse clubs and bulk sellers: give the equivalent price for the SAME pack size (scaled down from their bulk price).",
        `Country: ${COUNTRY[st.country] || st.country}. Currency: ${st.currency}.\nStores: ${JSON.stringify(st.stores)}\nProducts: ` +
        JSON.stringify(st.products.map((p: any) => ({ id: p.id, name: p.name, pack: p.unit }))));
      const r = await admin.rpc("price_job_save", { p_country: st.country, rows: Array.isArray(j.prices) ? j.prices : [] });
      saved.push({ country: st.country, n: r.data, err: r.error?.message });
    } catch (e) { saved.push({ country: st.country, err: String(e) }); break; }
  }
  out.saved = saved;
  console.log(JSON.stringify(out));
  return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json" } });
});

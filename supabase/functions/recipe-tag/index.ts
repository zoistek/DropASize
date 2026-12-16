import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// spec 006: one-off (re-runnable) tagger for recipe_library filter columns. Tags up to 25 untagged rows per call.
// Auth: x-cron-key checked by price_cron_ok (same Vault key as the price job).
const MODELS = ["gpt-5.5-mini", "gpt-5.4-mini", "gpt-5.1-mini", "gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini"];
const REGIONS = ["Gujarati", "Punjabi", "North Indian", "South Indian", "Bengali", "Tamil", "Hyderabadi", "Kerala", "Bihari", "Kashmiri", "Rajasthani", "Maharashtrian", "Goan",
  "British", "Italian", "Mediterranean", "Mexican", "Chinese", "Korean", "Japanese", "Thai", "Middle Eastern", "Turkish", "Lebanese", "Greek", "Vietnamese", "Malaysian",
  "Indonesian", "Spanish", "French", "American", "Caribbean", "African", "Pakistani", "Bangladeshi", "Sri Lankan", "Nepali", "Fusion"];
const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks", "Desserts", "Smoothies & shakes", "Soups & salads", "Family meals", "Meal prep"];
const DIETS = ["Vegetarian", "Vegan", "Pescatarian", "Halal", "Jain", "Swaminarayan", "Dairy-free", "Gluten-free", "No onion & garlic"];

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if ((await admin.rpc("price_cron_ok", { k: req.headers.get("x-cron-key") || "" })).data !== true) return new Response("forbidden", { status: 403 });
  const key = Deno.env.get("OPENAI_API_KEY") || (await admin.rpc("get_openai_key")).data;
  if (!key) return new Response("no key", { status: 500 });
  let model = "gpt-4o-mini";
  try {
    const d = await (await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${key}` } })).json();
    const ids = new Set((d.data || []).map((m: { id: string }) => m.id)); model = MODELS.find((m) => ids.has(m)) || model;
  } catch { /* default */ }
  const { data: rows } = await admin.from("recipe_library").select("id,meal,cuisine,diet,data").is("tagged_at", null).limit(25);
  if (!rows?.length) return new Response(JSON.stringify({ done: true }), { headers: { "Content-Type": "application/json" } });
  const input = rows.map((r: any) => ({ id: r.id, name: r.data?.name, cuisine: r.cuisine, meal: r.meal, diet: r.diet, kcal: r.data?.kcal,
    ingredients: (r.data?.ingredients || []).map((i: any) => `${i.g || ""}g ${i.name}`) }));
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, response_format: { type: "json_object" }, messages: [{ role: "system", content:
      "You tag recipes for filters. Return JSON {\"r\":[{\"id\":string,\"region\":string|null,\"meals\":string[],\"diets\":string[],\"sugar\":number}]}, one per input. " +
      `region: the most specific of ${JSON.stringify(REGIONS)} that truly fits, else null. ` +
      `meals: every fitting one of ${JSON.stringify(MEALS)} (a main dish usually fits Lunch and Dinner; Family meals = shareable mains; Meal prep = keeps well 3+ days). ` +
      `diets: ONLY those from ${JSON.stringify(DIETS)} the ingredient list proves. Vegetarian: no meat/fish/gelatin. Vegan: also no dairy, egg, honey. Pescatarian: no meat (fish ok). ` +
      "Halal: no pork, alcohol, gelatin or non-halal animal fat. Jain: vegetarian, no eggs, no root vegetables (onion, garlic, potato, carrot, beetroot, radish, ginger, etc.), no honey, no mushrooms. " +
      "Swaminarayan: vegetarian, no eggs, no onion, no garlic. Dairy-free: no milk products. Gluten-free: no wheat, barley, rye, regular oats, soy sauce unless stated gluten-free. " +
      "No onion & garlic: none of onion, garlic, shallot, leek, chives. If unsure, leave it out. sugar: total sugars in grams per serving, best estimate." },
      { role: "user", content: JSON.stringify(input) }] }),
  });
  if (!res.ok) return new Response("openai " + res.status + " " + (await res.text()).slice(0, 200), { status: 502 });
  const out = JSON.parse((await res.json()).choices?.[0]?.message?.content || "{}").r || [];
  let n = 0;
  for (const t of out) {
    if (!rows.some((r: any) => r.id === t.id)) continue;
    const { error } = await admin.from("recipe_library").update({
      region: REGIONS.includes(t.region) ? t.region : null,
      meal_types: (t.meals || []).filter((m: string) => MEALS.includes(m)),
      diets: (t.diets || []).filter((d: string) => DIETS.includes(d)),
      sugar: Number.isFinite(+t.sugar) && +t.sugar >= 0 && +t.sugar < 300 ? Math.round(+t.sugar * 10) / 10 : null,
      tagged_at: new Date().toISOString(),
    }).eq("id", t.id);
    if (!error) n++;
  }
  return new Response(JSON.stringify({ model, tagged: n, of: rows.length }), { headers: { "Content-Type": "application/json" } });
});

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// Turns a RevenueCat event into "is this user Premium until when".
// Premium until the event's expiration time, except an EXPIRATION event, which ends it now,
// so a cancelled subscription stays Premium until the paid period runs out.
// (Plain JavaScript inside, so tools/tests/premium-server.test.js can run it.)
function statusFromEvent(ev, now) {
  if (!ev || typeof ev !== "object") return null;
  const type = String(ev.type || "");
  if (type === "TEST" || type === "TRANSFER") return null;
  const id = String(ev.app_user_id || "");
  // Only real accounts (Supabase UUIDs); RevenueCat's anonymous ids are ignored.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const ents = Array.isArray(ev.entitlement_ids) ? ev.entitlement_ids : (ev.entitlement_id ? [ev.entitlement_id] : []);
  if (ents.length && !ents.includes("premium")) return null;
  const exp = Number(ev.expiration_at_ms) || 0;
  return {
    userId: id.toLowerCase(),
    premium: type === "EXPIRATION" ? false : exp > now,
    expiresAt: exp ? new Date(exp).toISOString() : null,
    eventMs: Number(ev.event_timestamp_ms) || 0,
  };
}
// end statusFromEvent

// RevenueCat calls this whenever someone subscribes, renews, cancels or lets a subscription lapse.
// It is the only thing that grants Premium. RevenueCat sends the secret value from the REVENUECAT_WEBHOOK_AUTH setting
// in the "Authorization" header; anything without it is refused.

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const secret = Deno.env.get("REVENUECAT_WEBHOOK_AUTH") ?? "";
  if (!secret || !sameSecret(req.headers.get("authorization") ?? "", secret)) return json({ error: "Unauthorized" }, 401);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const s = statusFromEvent(body?.event, Date.now());
  if (!s) return json({ ok: true, ignored: "not a Premium event for a member" });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cur, error: readErr } = await admin.from("premium_status").select("manual,event_ms").eq("user_id", s.userId).maybeSingle();
  if (readErr) { console.error("premium read failed", readErr.message); return json({ error: "Try again" }, 500); }
  if (cur?.manual) return json({ ok: true, ignored: "set by hand" });
  if (cur && s.eventMs && s.eventMs < Number(cur.event_ms)) return json({ ok: true, ignored: "older than what we have" });

  const { error } = await admin.from("premium_status").upsert({
    user_id: s.userId, premium: s.premium, expires_at: s.expiresAt, event_ms: s.eventMs, updated_at: new Date().toISOString(),
  });
  if (error) {
    if (error.code === "23503") return json({ ok: true, ignored: "account no longer exists" });
    console.error("premium write failed", error.message);
    return json({ error: "Try again" }, 500);
  }
  console.log("premium", s.userId, s.premium, s.expiresAt);
  return json({ ok: true });
});

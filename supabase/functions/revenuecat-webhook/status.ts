// Turns a RevenueCat webhook event into "is this user Premium until when". Kept free of types and imports so it is easy to test.
// Rule: Premium until the event's expiration time, except an EXPIRATION event, which ends it now.
// A cancelled subscription therefore stays Premium until the period she paid for runs out.
export function statusFromEvent(ev, now) {
  if (!ev || typeof ev !== "object") return null;
  const type = String(ev.type || "");
  if (type === "TEST" || type === "TRANSFER") return null;
  const id = String(ev.app_user_id || "");
  // Only real accounts (our users' ids are Supabase UUIDs); RevenueCat's anonymous ids are ignored.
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

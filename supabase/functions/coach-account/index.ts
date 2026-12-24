import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// Nourish&Thrive coach account tools. Only coaches may call this.
// action "set_password": give any account a new password.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const asCaller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await asCaller.auth.getUser();
  if (!user) return json({ error: "Please log in" }, 401);
  const active = await asCaller.rpc("account_status");
  if (active.error) return json({ error: "Could not verify account access" }, 503);
  if (active.data !== "active") return json({ error: "Only active coaches can do this" }, 403);
  const { data: coach, error: roleErr } = await asCaller.rpc("is_coach");
  if (roleErr || coach !== true) return json({ error: "Only coaches can do this" }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (body?.action === "set_password") {
    const id = String(body.user_id || "");
    const pw = String(body.password || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "Unknown account" }, 400);
    if (pw.length < 6) return json({ error: "Password needs at least 6 characters" }, 400);
    if (pw.length > 72) return json({ error: "Password is too long (72 characters max)" }, 400);
    // Password resets are limited to the main admins, for members and coaches alike.
    const main = await asCaller.rpc("is_main_admin");
    if (main.error || main.data !== true) return json({ error: "Only a main admin can reset passwords" }, 403);
    const targetRole = await admin.from("profiles").select("role").eq("id", id).maybeSingle();
    if (targetRole.error) return json({ error: "Could not verify target permissions" }, 503);
    if (!targetRole.data) return json({ error: "Unknown account" }, 404);
    const { error } = await admin.auth.admin.updateUserById(id, { password: pw });
    if (error) {
      console.error("set_password failed", error.message);
      return json({ error: /weak|pwned|leaked/i.test(error.message) ? "That password is too easy to guess. Try a longer one." : "Could not change the password" }, 400);
    }
    const revoked = await admin.rpc("moderation_revoke_sessions", { p_user: id });
    if (revoked.error) return json({ error: "Password changed, but session revocation failed. Contact the main admin." }, 500);
    console.log("Password changed by coach", user.id, "for", id);
    return json({ ok: true });
  }

  return json({ error: "Unknown action" }, 400);
});

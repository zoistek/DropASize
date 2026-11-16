import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// Deletes the signed-in person's account and everything linked to it:
// profile photo files, shared entries (leaderboard, squad, recipes sent in), squad membership,
// then the login itself. Deleting the login also removes their saved data, coach messages,
// AI usage and reports (database cascade).

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const asCaller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await asCaller.auth.getUser();
  if (!user) return json({ error: "Please log in" }, 401);
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const uid = user.id;
  try {
    // 1. profile photo files
    const { data: files } = await admin.storage.from("avatars").list(uid, { limit: 1000 });
    if (files && files.length) await admin.storage.from("avatars").remove(files.map((f) => `${uid}/${f.name}`));
    // 2. shared entries written by this person
    await admin.from("shared_docs").delete().eq("doc_id", uid);
    // 3. squad membership
    const { data: sq } = await admin.from("shared_docs").select("data").eq("collection", "config").eq("doc_id", "squads").maybeSingle();
    if (sq?.data?.members && sq.data.members[uid]) {
      delete sq.data.members[uid];
      await admin.from("shared_docs").update({ data: sq.data }).eq("collection", "config").eq("doc_id", "squads");
    }
    // 4. the login (cascades to profiles, user_data, coach_notes, ai_usage, reports)
    const { error } = await admin.auth.admin.deleteUser(uid);
    if (error) throw error;
    console.log("Account deleted", uid);
    return json({ ok: true });
  } catch (e) {
    console.error("delete-account failed", uid, String((e as Error).message || e));
    return json({ error: "Could not delete the account. Please try again or contact us." }, 500);
  }
});

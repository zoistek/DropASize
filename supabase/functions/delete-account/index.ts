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
  const checked = (result: any) => { if (result.error) throw result.error; return result.data; };
  async function clearAvatars(prefix: string): Promise<void> {
    for (;;) {
      const files = checked(await admin.storage.from("avatars").list(prefix, { limit: 1000 }));
      if (!files?.length) return;
      const paths: string[] = [];
      for (const file of files) {
        const path = `${prefix}/${file.name}`;
        if (file.id === null) await clearAvatars(path);
        else paths.push(path);
      }
      if (paths.length) checked(await admin.storage.from("avatars").remove(paths));
    }
  }
  try {
    // Stop new writes and refreshes before removing data. A failed cleanup stays blocked for retry.
    checked(await admin.auth.admin.updateUserById(uid, { ban_duration: "876000h" }));
    checked(await admin.rpc("moderation_revoke_sessions", { p_user: uid }));
    await clearAvatars(uid);
    checked(await admin.from("shared_docs").delete().eq("doc_id", uid));
    const sq = checked(await admin.from("shared_docs").select("data").eq("collection", "config").eq("doc_id", "squads").maybeSingle());
    if (sq?.data?.members && sq.data.members[uid]) {
      delete sq.data.members[uid];
      checked(await admin.from("shared_docs").update({ data: sq.data }).eq("collection", "config").eq("doc_id", "squads"));
    }
    checked(await admin.auth.admin.deleteUser(uid));
    console.log("Account deleted", uid);
    return json({ ok: true });
  } catch (e) {
    console.error("delete-account failed", uid, String((e as Error).message || e));
    return json({ error: "Could not delete the account. Please try again or contact us." }, 500);
  }
});

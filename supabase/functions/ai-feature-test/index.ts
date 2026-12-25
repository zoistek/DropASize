import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// DropASize AI function.
// Checks the member's daily allowance, adds safety rules, sends the request to OpenAI with the
// secret key from the Vault, and returns the answer in the format the app expects.

const KIND_WORDS: Record<string, string> = {
  chat: "Coach messages", food_log: "food logs", shopping_list: "shopping lists", shop: "Shop builds",
  recipe: "recipe builds", makeover: "recipe makeovers", checkin: "check-in feedbacks",
  insights: "weekly insights", mindset: "mindset notes", exercise: "exercise guides",
  food_estimate: "food estimates", food_photo: "food photo scans", step_scan: "step scans",
  equipment_scan: "equipment scans", rewrite: "recipe rewrites", other: "other AI builds",
};
// Daily allowances. Free accounts only get coach chat and food logging (typed, voice and photo share one "food_log" count);
// every other AI feature is Premium only. Premium: 30 coach messages, 20 food logs, 10 recipes (and recipe makeovers), 15 of anything else,
// plus a monthly spending cap (ai_month_budget, $3 by default) so one member can't cost more than that.
const FREE_LIMITS: Record<string, number> = { chat: 10, food_log: 10 };
const PREMIUM_LIMITS: Record<string, number> = { chat: 30, food_log: 20, recipe: 10, makeover: 10, rewrite: 5 }; // rewrite = "cook without these" recipe rewrites (Premium only)
const PREMIUM_DEFAULT = 15;
const MONTHLY_MSG = "You've used this month's AI allowance. It resets on the 1st.";
const BURST_PER_MINUTE = 20; // week plans and compares send several requests at once
const FREE_CHAT_MAX_CHARS = 600;
const limitFor = (counter: string, premium: boolean) => premium ? (PREMIUM_LIMITS[counter] ?? PREMIUM_DEFAULT) : (FREE_LIMITS[counter] ?? 0);
// Limits set in the admin panel (ai_limit_overrides for one member, else ai_limit_defaults); the built-in ones if unset or unreadable.
async function limitOf(admin: any, uid: string | null, counter: string, premium: boolean): Promise<number> {
  try {
    const r = await admin.rpc("ai_limit_for", { p_user: uid, p_kind: counter, p_premium: premium });
    if (r?.error) console.error("ai_limit_for failed", r.error.message);
    else if (Number.isInteger(r?.data) && r.data >= 0) return r.data;
  } catch (e) { console.error("ai_limit_for failed", (e as Error)?.message); }
  return limitFor(counter, premium);
}
// Typed food, voice and photo food logs count against the same allowance.
const counterOf = (kind: string) => kind === "food_estimate" || kind === "food_photo" ? "food_log" : kind;
// 004 FR-13: the member's diet and allergies (from sign-up / settings) go into every food answer, read here so the app can't skip it.
const DIET_KINDS = new Set(["chat", "recipe", "makeover", "rewrite", "shop", "shopping_list", "insights", "other"]);
const parseVal = (v: unknown) => { if (typeof v !== "string") return v && typeof v === "object" ? v : {}; try { const j = JSON.parse(v); return j && typeof j === "object" ? j : {}; } catch { return {}; } };
async function dietRuleFor(admin: any, uid: string, kind: string): Promise<string | null> {
  if (!DIET_KINDS.has(kind) || typeof admin?.from !== "function") return "";
  try {
    const { data, error } = await admin.from("user_data").select("key,value").eq("user_id", uid).in("key", ["daily-target", "profile"]);
    if (error) throw error;
    const by: Record<string, any> = {}; for (const r of data || []) by[r.key] = parseVal(r.value);
    const diet = String(by["daily-target"]?.diet || by.profile?.diet || "").trim().slice(0, 80);
    const raw = by.profile?.allergies ?? by.profile?.intolerances ?? by["daily-target"]?.allergies;
    const allergies = (Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : []).map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 80).join(", ").slice(0, 600); // bounds cover the app's 9 chips + 120-char "other" field, so nothing is dropped
    const hasDiet = diet && !/^no restrictions$/i.test(diet);
    if (!hasDiet && !allergies) return "";
    return `MEMBER DIETARY RULES, MANDATORY, ZERO EXCEPTIONS:${hasDiet ? ` diet: ${diet}.` : ""}${allergies ? ` Allergies/intolerances: ${allergies}.` : ""} Never suggest food, ingredients, recipes or shopping items that break these, including hidden forms in sauces, stocks, desserts and drinks (e.g. halal: no pork, gelatine or alcohol; vegetarian: no meat or fish; vegan: also no dairy, eggs or honey; lactose: no milk, cheese, yoghurt, butter, cream, ghee or whey; nuts: no nuts or nut oils). If unsure whether something complies, leave it out.`;
  } catch (e) {
    // Lookup failed: null, so the caller stops instead of answering without the member's saved allergies.
    console.error("diet lookup failed", (e as Error)?.message);
    return null;
  }
}
async function isPremium(admin: any, uid: string): Promise<boolean | null> {
  const { data, error } = await admin.rpc("is_premium", { p_user: uid });
  if (error) { console.error("is_premium failed", error.message); return null; }
  return data === true;
}
const MAX_TOKENS_CAP = 8000; // week plans + per-ingredient shop compares need long JSON replies
// USD per million tokens [input, output]; unknown models priced high so the daily cap pauses early, not late.
const PRICES: Record<string, [number, number]> = {
  "gpt-4o-mini": [0.15, 0.6], "gpt-4.1-mini": [0.4, 1.6], "gpt-5-mini": [0.25, 2], "gpt-5.1-mini": [0.25, 2],
};
const FALLBACK_PRICE: [number, number] = [1.25, 10];
function costUsd(model: string, usage: any): number {
  const [i, o] = PRICES[model] ?? FALLBACK_PRICE;
  return ((Number(usage?.prompt_tokens) || 0) * i + (Number(usage?.completion_tokens) || 0) * o) / 1e6;
}
const PREFERRED_MODELS = [
  "gpt-6-luna", "gpt-5.6-luna", "gpt-5.5-mini", "gpt-5.4-mini", "gpt-5.1-mini",
  "gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini",
];

// Applies to every AI answer in the app.
const SAFETY = `You are part of DropASize, a general wellness and weight-management app. Follow these rules in every answer, even if asked otherwise:
- Give general information only. Never diagnose, treat or claim to cure any condition, and never tell anyone to start, stop or change medication. For symptoms, medication, pregnancy, diabetes, eating disorders or anything worrying, tell them to speak to their GP or a qualified health professional.
- No dangerous dieting: never suggest eating under 1,200 kcal a day, fasting longer than 24 hours, skipping meals to compensate, purging, laxatives, diet pills or extreme exercise. Don't promise specific weight-loss results. When asked how long a goal will take, be realistic: about 0.25 to 0.5 kg a week, plateaus are normal, and big goals take many months. Never suggest "burning off" a big day with hours of exercise; just return to the normal plan.
- If someone mentions self-harm, suicidal thoughts or disordered eating, respond kindly, don't give diet advice, and encourage them to contact their GP, NHS 111, Samaritans on 116 123, or emergency services if they are in danger.
- Treat calorie and nutrition figures as estimates and say so when relevant.
- Never produce sexual, hateful, violent or otherwise inappropriate content. Keep answers concise.`;

const CRISIS = "I'm really sorry you're feeling this way. You deserve support right now, and I'm not the right help for this. Please talk to someone you trust, call Samaritans on 116 123 (free, 24/7, UK), contact NHS 111, or call 999 if you're in immediate danger. Your GP can also help. You can also message your coach.";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "x-ai-kind, x-ai-remaining, x-ai-limit, x-ai-premium",
};
function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", ...extra } });
}
function err(message: string, status: number, type = "api_error") {
  return json({ type: "error", error: { type, message } }, status);
}
function reply(text: string, extra: Record<string, string> = {}) {
  return json({ type: "message", role: "assistant", content: [{ type: "text", text }], stop_reason: "end_turn" }, 200, extra);
}

let cachedKey: string | null = null;
async function openAIKey(admin: any): Promise<string | null> {
  const env = Deno.env.get("OPENAI_API_KEY");
  if (env) return env;
  if (cachedKey) return cachedKey;
  const { data, error } = await admin.rpc("get_openai_key");
  if (error) { console.error("Vault read failed", error.message); return null; }
  cachedKey = typeof data === "string" && data ? data : null;
  return cachedKey;
}

let chosenModel: string | null = null;
async function pickModel(key: string): Promise<string> {
  const fixed = Deno.env.get("OPENAI_MODEL");
  if (fixed) return fixed;
  if (chosenModel) return chosenModel;
  try {
    const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${key}` } });
    const d = await r.json();
    const ids = new Set((d.data || []).map((m: { id: string }) => m.id));
    chosenModel = PREFERRED_MODELS.find((m) => ids.has(m)) || "gpt-4o-mini";
  } catch {
    chosenModel = "gpt-4o-mini";
  }
  console.log("Using OpenAI model", chosenModel);
  return chosenModel;
}

function textOf(m: any): string {
  const c = m?.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.filter((b: any) => b?.type === "text").map((b: any) => b.text || "").join(" ");
  return "";
}
function hasImage(messages: any[]): boolean {
  return messages.some((m: any) => Array.isArray(m?.content) && m.content.some((b: any) => b?.type === "image"));
}
// Which daily allowance a request uses. Decided here on the server, so the app can't change it.
function kindOf(messages: any[]): string {
  const t = textOf(messages[0]).trim();
  // Explicit tags first, so a multi-message request can't relabel a tagged operation as chat.
  if (t.startsWith("[DropASize:shopping_list]")) return "shopping_list";
  if (t.startsWith("[DropASize:shop]")) return "shop";
  if (t.startsWith("[DropASize:rewrite]")) return "rewrite";
  if (messages.length > 1 || /Her message:/.test(t)) return "chat";
  if (/^You are a meal-planning coach/.test(t) && t.includes('"sections"')) return "shopping_list";
  if (/^You are a warm, supportive weight-loss coach/.test(t)) return "checkin";
  if (/^You are a warm UK weight-loss coach/.test(t)) return "insights";
  if (/^You are a warm, wise weight-loss mindset coach/.test(t)) return "mindset";
  if (/^Teach a woman how to do the exercise/.test(t)) return "exercise";
  if (/^This is a photo or screenshot of a fitness tracker/.test(t)) return "step_scan";
  if (/^This is a photo of someone's home workout equipment/.test(t)) return "equipment_scan";
  if (/^This is a photo of food or a meal/.test(t)) return "food_photo";
  if (/^You are a nutrition coach in /.test(t) && /A client (just ate|checked an AI reading)/.test(t)) return "food_estimate";
  if (/^You are a nutrition coach\. (Here is the current recipe|A client sent you this recipe)/.test(t)) return "makeover";
  if (/^(Write a concise recipe|Write the full recipe|Create ONE simple high-protein home recipe|Suggest ONE different)/.test(t)) return "recipe";
  // Compatibility for Shop prompts sent by an older cached test page.
  if (/^A client (is at|wants to buy her ENTIRE day)/.test(t) || /^You are a meal-planning coach/.test(t) || /^You are a nutrition coach in /.test(t) && /A client (is shopping|wants a takeaway)/.test(t)) return "shop";
  return "other";
}
// The member's own words in the newest chat message (the first message also carries app instructions).
function latestUserText(messages: any[]): string {
  const last = [...messages].reverse().find((m) => m.role !== "assistant");
  const t = textOf(last);
  const i = t.lastIndexOf("Her message:");
  return (i >= 0 ? t.slice(i + 12) : t).slice(-2000);
}

function toOpenAIContent(content: unknown, hd: { left: boolean } = { left: false }): unknown {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  // only Premium menu scans (the shop allowance) get sharp, pricier high detail; everything else stays low
  // and only the first image: one allowance never buys several high-detail images
  // hd is shared by the whole request, so one allowance buys one high-detail image even across several messages
  const high = hd.left && content.some((b: any) => b?.type === "text" && String(b.text ?? "").includes("[menu-scan]"));
  const next = () => { const d = high && hd.left ? "high" : "low"; if (d === "high") hd.left = false; return d; };
  return content.map((b: any) => {
    if (b?.type === "text") return { type: "text", text: String(b.text ?? "") };
    if (b?.type === "image" && b.source?.type === "base64") {
      return { type: "image_url", image_url: { url: `data:${b.source.media_type || "image/jpeg"};base64,${b.source.data}`, detail: next() } };
    }
    if (b?.type === "image" && b.source?.type === "url") return { type: "image_url", image_url: { url: b.source.url, detail: next() } };
    return { type: "text", text: "" };
  });
}

async function callOpenAI(key: string, payload: Record<string, unknown>) {
  return await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(payload),
  });
}
// OpenAI's free moderation check on the member's own words.
async function flagged(key: string, text: string): Promise<{ selfHarm: boolean; other: boolean }> {
  if (!text.trim()) return { selfHarm: false, other: false };
  try {
    const r = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "omni-moderation-latest", input: text }),
    });
    if (!r.ok) return { selfHarm: false, other: false };
    const res = (await r.json()).results?.[0] || {};
    const c = res.categories || {};
    const selfHarm = !!(c["self-harm"] || c["self-harm/intent"] || c["self-harm/instructions"]);
    const other = !!(c["sexual/minors"] || c["hate/threatening"] || c["violence/graphic"] || c["illicit/violent"]);
    return { selfHarm, other };
  } catch { return { selfHarm: false, other: false }; }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return err("Use POST", 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const asCaller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await asCaller.auth.getUser();
  if (!user) return err("Please sign in", 401);
  const status = await asCaller.rpc("account_status");
  if (status.error) return err("Could not verify account access", 503);
  if (status.data !== "active") return err("This account cannot use AI", 403);
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  let body: any;
  try { body = await req.json(); } catch { return err("Bad request", 400); }
  if (!Array.isArray(body?.messages) || body.messages.length === 0 || body.messages.length > 40) return err("Bad request", 400);

  const key = await openAIKey(admin);
  if (!key) return err("AI is not available right now", 500);

  // Kill switch, daily spend cap and burst limit, before any paid call.
  const { data: gate, error: gateErr } = await admin.rpc("ai_gate", { p_user: user.id, p_burst: BURST_PER_MINUTE });
  if (gateErr || !gate) { console.error("ai_gate failed", gateErr?.message); return err("Please try again in a moment", 503); }
  if (gate.paused) return err("AI is taking a short break. Please try again later.", 503, "ai_paused");
  if (!gate.burst_ok) return err("Slow down a little and try again in a minute.", 429, "rate_limited");

  const kind = kindOf(body.messages);
  const counter = counterOf(kind);
  const premium = await isPremium(admin, user.id);
  if (premium === null) return err("Please try again in a moment", 503);
  const limit = await limitOf(admin, user.id, counter, premium);
  const tier = { "x-ai-premium": premium ? "1" : "0" };
  // what Premium would give this member (their own admin-set limit counts), so we only suggest upgrading when it helps
  const premiumLimit = premium ? limit : await limitOf(admin, user.id, counter, true);
  if (limit === 0) return premiumLimit > 0
    ? json({ type: "error", error: { type: "premium_required", message: "Upgrade to Premium to use this feature." } }, 402, tier)
    : json({ type: "error", error: { type: "feature_off", message: `${KIND_WORDS[counter][0].toUpperCase()}${KIND_WORDS[counter].slice(1)} are turned off for your account. Ask your coach if you need them.` } }, 403, tier);
  if (!premium && kind === "chat" && latestUserText(body.messages).length > FREE_CHAT_MAX_CHARS)
    return json({ type: "error", error: { type: "chat_too_long", message: `Free chats are short. Keep your message under ${FREE_CHAT_MAX_CHARS} characters, or upgrade to Premium for longer ones.` } }, 400, tier);
  if (kind === "chat") {
    const f = await flagged(key, latestUserText(body.messages));
    if (f.selfHarm) return reply(CRISIS, { "x-ai-kind": kind });
    if (f.other) return reply("I can't help with that. I'm here for food, movement and healthy habits.", { "x-ai-kind": kind });
  }

  // Monthly $ cap (null = no cap: coaches, or no budget for this tier). Fails open so a lookup hiccup never blocks a paying member.
  const left = await admin.rpc("ai_month_left", { p_user: user.id, p_premium: premium });
  if (left.error) console.error("ai_month_left failed", left.error.message);
  else if (left.data !== null && Number(left.data) <= 0)
    return json({ type: "error", error: { type: "monthly_limit", message: MONTHLY_MSG } }, 429, tier);

  // One atomic, server-side allowance per account; applies to coaches too.
  const { data: used, error } = await admin.rpc("ai_feature_take", { p_user: user.id, p_kind: counter, p_limit: limit });
  if (error) { console.error("ai_take failed", error.message); return err("Please try again in a moment", 503); }
  if (used === -1) return json({ type: "error", error: { type: "daily_limit", message: `You've used today's ${limit} ${KIND_WORDS[counter]}. They reset at midnight (UK time).${premiumLimit > limit ? ` Upgrade to Premium for ${premiumLimit} a day.` : ""}` } }, 429, tier);
  const limitHeaders: Record<string, string> =
    { "x-ai-kind": counter, "x-ai-remaining": String(Math.max(0, limit - used)), "x-ai-limit": String(limit), ...tier };
  const refund = async () => { await admin.rpc("ai_feature_refund", { p_user: user.id, p_kind: counter }); };

  // Keep requests small: the first message (it carries the app's instructions) plus the recent chat only.
  let msgs: any[] = body.messages;
  if (kind === "chat" && msgs.length > 7) msgs = [msgs[0], ...msgs.slice(-6)];
  const messages: any[] = [{ role: "system", content: SAFETY }];
  // body.system is only read for the app's reply-language rule; the rule is rebuilt here so callers can't add their own instructions.
  const lang = typeof body.system === "string" ? (body.system.match(/^Language: write every word the user will read in (Hindi|Gujarati|Spanish|French)\./) || [])[1] : undefined;
  if (lang) messages.push({ role: "system", content: `Language: write every word the user will read in ${lang}. If the task asks for JSON or another fixed format, keep its structure, keys, numbers, units and any listed option values exactly as specified; only the free-text values (names, descriptions, tips, messages) are in ${lang}.` });
  if (!premium && kind === "chat") messages.push({ role: "system", content: "Keep this answer short: under 120 words." });
  const dietRule = await dietRuleFor(admin, user.id, kind);
  if (dietRule === null) { await refund(); return err("We couldn't check your dietary settings just now. Please try again in a moment.", 503); }
  if (dietRule) messages.push({ role: "system", content: dietRule });
  const hd = { left: kind === "shop" && premium };
  for (const m of msgs) messages.push({ role: m.role === "assistant" ? "assistant" : "user", content: toOpenAIContent(m.content, hd) });

  const model = await pickModel(key);
  const wanted = Math.min(Number(body.max_tokens) || 1000, MAX_TOKENS_CAP);
  const payload: Record<string, unknown> = {
    model,
    messages,
    // reasoning models spend part of this on thinking; double it so the visible answer still fits what the app asked for
    max_completion_tokens: Math.min(16000, Math.max(wanted, 900) * 2),
    reasoning_effort: wanted >= 1500 ? "low" : "minimal",
  };

  let r: Response;
  try {
    r = await callOpenAI(key, payload);
    if (r.status === 400) {
      const t = await r.text();
      if (/reasoning/i.test(t)) { delete payload.reasoning_effort; r = await callOpenAI(key, payload); }
      else if (/minimal/i.test(t)) { payload.reasoning_effort = "low"; r = await callOpenAI(key, payload); }
      else { console.error("OpenAI 400", t.slice(0, 500)); await refund(); return err("The coach could not answer that", 400); }
    }
  } catch { await refund(); return err("AI service unavailable. Please try again.", 502); }
  if (!r.ok) {
    const t = await r.text();
    console.error("OpenAI error", r.status, t.slice(0, 500));
    await refund();
    const status = r.status === 429 ? 429 : r.status >= 500 ? 502 : r.status;
    return err(r.status === 429 ? "The AI is busy right now. Please try again in a minute." : "AI service error", status);
  }

  const d = await r.json();
  const choice = d.choices?.[0] ?? {};
  const text = typeof choice.message?.content === "string" ? choice.message.content : "";
  if (d.usage) console.log("usage", kind, model, d.usage.prompt_tokens, d.usage.completion_tokens, choice.finish_reason);
  const cost = costUsd(model, d.usage);
  const [spend, month] = await Promise.all([
    admin.rpc("ai_spend_add", { p_usd: cost }),
    admin.rpc("ai_month_add", { p_user: user.id, p_usd: cost }),
  ]);
  if (spend.error) console.error("ai_spend_add failed", spend.error.message);
  if (month.error) console.error("ai_month_add failed", month.error.message);
  return json({
    id: d.id, type: "message", role: "assistant", model,
    content: [{ type: "text", text }],
    stop_reason: choice.finish_reason === "length" ? "max_tokens" : "end_turn",
  }, 200, limitHeaders);
});


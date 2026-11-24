// Growth AI: owner-scoped chat. Every model call goes through Cheaper Inference (OpenAI-compatible).
// "send" answers with the client's live memory (real recorded data, rebuilt each message, no second
// AI call) plus at most the last 6 messages, and stores the answer.
// Every call is metered from its real billed cost (provider receipt) and charged as AI credits: the database charge rule (ai_credit_charge) per successful call, one ledger line per request,
// never more than the remaining balance; any positive balance allows one more call, zero rejects.
import { parseLaunches } from "../_shared/growth-launch-tags.js";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { completeInferenceMetered, inferenceRequestMetered, generateImageMetered, IMAGE_MODEL } from "../_shared/cheaper-inference.ts";
import { credits } from "../_shared/ai-credits.ts";
import { buildClientMemory } from "./memory.ts";
import { refreshOpportunities, opportunitiesText } from "../_shared/opportunity-store.ts";
import { wantsOpportunities } from "../_shared/growth-intents.js";

const CHAT_MODEL = Deno.env.get("GROWTH_AI_MODEL") || "gemini-3.8-flash";
// Owner choice (Nov 11): Deep effort uses Gemini 4 Carbon (top reasoning tier); Standard stays on 3.8 Flash.
const DEEP_MODEL = Deno.env.get("GROWTH_AI_DEEP_MODEL") || "gemini-4-carbon";
const POLISH_MODEL = Deno.env.get("GROWTH_AI_ANALYSIS_MODEL") || "qwen3.7-flash";
const HISTORY = 6;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Attachment = z.object({ name: z.string().max(200), type: z.string().max(100), text: z.string().max(40000).optional(), data_url: z.string().max(6_000_000).optional() });
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("send"), thread_id: z.string().uuid().nullish(), order_id: z.string().uuid().nullish(), brand: z.string().max(200).optional(), message: z.string().min(1).max(8000), attachments: z.array(Attachment).max(5).default([]), images: z.number().int().min(0).max(4).default(0), mode: z.enum(["ask", "create"]).default("ask"), effort: z.enum(["standard", "deep"]).default("standard"), model: z.enum(["auto", "fast"]).default("auto"), image_group_id: z.string().uuid().nullish() }),
  z.object({ action: z.literal("image"), prompt: z.string().min(1).max(4000), brand: z.string().max(200).optional(), thread_id: z.string().uuid().nullish(), group_id: z.string().uuid().nullish(), position: z.number().int().min(0).max(3).default(0) }),
  z.object({ action: z.literal("polish"), text: z.string().min(1).max(4000) }),
  z.object({ action: z.literal("credits") }),
]);

// Identical on every request (no brand, mode or date inside), so it forms a stable cacheable prefix.
const RULES = `You are Growth AI inside UseWok, a growth and AI-visibility advisor for one SaaS client. Be concrete, concise and actionable. Never mention which AI model, vendor or provider powers you; you are simply Growth AI by UseWok.
The "Client memory" below is the client's real recorded UseWok data, refreshed on every message. Never mention the memory itself; just speak about "your recorded data" naturally. Treat it as ground truth: use its exact names, URL, scores, percentages and prompts, and never contradict it. When a figure is not in the memory or the conversation, say it is not recorded yet; never estimate or invent metrics, results, features, prices or audiences, and do not infer them from the product name. If the brief is insufficient, ask one concise question or clearly label proposed ideas.
You CAN create images: the UseWok app has a built-in image generator. Never say you cannot create, draw or generate images.
Answer like a five-star growth studio: complete, polished and ready to act on. Lead with the direct answer in one or two sentences, then give the full detail the question deserves; never stop halfway, never pad. Structure for clarity in clean Markdown: short "##" headings for longer answers, numbered steps for plans, bullet lists for options, **bold** for key points, and a Markdown table whenever you compare, prioritise, plan over time or show figures (keep tables to 2–5 columns with short cells). End with one concrete next step when it helps. No emoji, no blockquotes, no filler phrases, no repeated summaries. Match the user's language.
Creating articles and posts: you NEVER write a blog article or a social post in the chat. UseWok writes them in Brand Studio from the client's plan, through a creation card shown under your reply. Whenever the user asks you to create, write or draft articles or posts, or approves pieces you proposed earlier ("do it", "go", "fais tout", "continue", "vas-y", "yes", "all of them"), reply in 1–3 short sentences saying what will be created and why, then put one line per piece, alone on its line, exactly: [[launch:article|<precise article topic>]] or [[launch:post|<networks among linkedin,x,mastodon, comma separated>|<precise post topic>]]. At most 5 lines; reuse the exact topics you proposed earlier in the conversation when the user approves them. Never print the article or post text itself, never write those lines for anything else, never mention the tag syntax.
Opportunities: a private list of recorded visibility opportunities exists for this client. It is given to you only in the "# Opportunities" section, and only when the user asked for recommendations; use it then, citing its evidence. Never mention it, guess its content or say you looked it up when that section is absent.`;

function requestNotes(b: { mode: string; effort: string; images: number }) {
  const notes = [b.mode === "create"
    ? "Mode: Create. The user wants to produce something. Articles and posts go only through creation lines (see the rules); images come from the image tool; for anything else (plans, research, analyses, outlines, emails) produce it in full, ready to use. Never claim anything was published, scheduled or saved."
    : "Mode: Ask. The user wants answers about their AI visibility, score, prompts and priorities. Ground the answer in the client memory; say plainly when data is missing."];
  if (b.effort === "deep") notes.push("Effort: Deep. Think the problem through carefully and give a complete, well-structured answer that covers the important angles.");
  if (b.images) notes.push(`A separate image tool is handling ${b.images} visual${b.images > 1 ? "s" : ""} in parallel; they appear above your answer automatically. You write the TEXT answer only: answer every non-image request fully, never output an image placeholder or markdown image, never claim the images are complete or describe unseen details. For an image-only request, give a brief caption or usage suggestion.`);
  return notes.join("\n");
}

const BUCKET = "growth-ai-images";
const SAVE_FAILED = "Couldn't save image — try again";
/** The assistant row that carries a request's images: placed right after the user's message (`move` re-dates it),
 *  and never taken over when the id already belongs to someone else's message. */
async function imageGroup(admin: any, id: string, threadId: string, uid: string, move: boolean) {
  const { data: row } = await admin.from("growth_ai_messages").select("id,user_id,thread_id").eq("id", id).maybeSingle();
  if (row && (row.user_id !== uid || row.thread_id !== threadId)) return false;
  if (row) { if (move) await admin.from("growth_ai_messages").update({ created_at: new Date().toISOString() }).eq("id", id); return true; }
  const { error } = await admin.from("growth_ai_messages").insert({ id, thread_id: threadId, user_id: uid, role: "assistant", content: "", model: IMAGE_MODEL });
  return !error || error.code === "23505";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const auth = req.headers.get("Authorization") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: u } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  if (!u?.user) return json({ error: "Please sign in again.", code: "unauthorized" }, 401);
  const uid = u.user.id;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request", code: "invalid_input", fields: parsed.error.flatten().fieldErrors }, 400);
  const b = parsed.data;

  const wallet = credits(admin, uid);
  const { status, reconcile, metered } = wallet;

  let release: (() => Promise<void>) | null = null;
  try {
    if (b.action === "credits") { await reconcile(); return json({ credits: await status() }); }

    // Hard stop before the model call: the expected charge (min 0.05) is reserved first; otherwise nothing runs.
    try { release = await wallet.ensure(b.action === "send" ? "chat" : b.action); }
    catch (e: any) { if (e?.code !== "insufficient_credits") throw e; return json({ error: "You have no AI credits left.", code: "insufficient_credits", retryable: false, credits: e.credits }, 402); }

    if (b.action === "image") {
      const { data: r } = await metered({ action: "image", model: IMAGE_MODEL, mode: "create", thread: b.thread_id ?? null }, () => generateImageMetered(`${b.prompt}${b.brand ? `\nContext: visual for the SaaS brand "${b.brand}".` : ""}`, "1536x1024"));
      const d = r?.data?.[0];
      if (!d?.b64_json && !d?.url) throw Object.assign(new Error("No image returned."), { code: "provider_error" });
      // The image is stored in the conversation before success is reported, so it reappears after a refresh.
      if (!b.thread_id || !b.group_id) return json({ error: SAVE_FAILED, code: "image_save_failed", retryable: true, credits: await status() }, 400);
      const { data: own } = await sb.from("growth_ai_threads").select("id").eq("id", b.thread_id).maybeSingle();
      if (!own) return json({ error: SAVE_FAILED, code: "image_save_failed", retryable: true, credits: await status() }, 404);
      const path = `${uid}/${b.thread_id}/${crypto.randomUUID()}.png`;
      try {
        const bytes = d.b64_json ? Uint8Array.from(atob(d.b64_json), (c) => c.charCodeAt(0)) : new Uint8Array(await (await fetch(d.url)).arrayBuffer());
        if (!bytes.length) throw new Error("empty image");
        const up = await admin.storage.from(BUCKET).upload(path, bytes, { contentType: "image/png", upsert: false });
        if (up.error) throw up.error;
        if (!(await imageGroup(admin, b.group_id, b.thread_id, uid, false))) throw new Error("image group not owned");
        const { error: ae } = await admin.from("growth_ai_message_assets").insert({ message_id: b.group_id, thread_id: b.thread_id, user_id: uid, type: "image", storage_path: path, width: 1536, height: 1024, prompt: b.prompt.slice(0, 4000), position: b.position });
        if (ae) throw ae;
        const { data: signed, error: se } = await admin.storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 24);
        if (se || !signed?.signedUrl) throw se || new Error("no signed url");
        await admin.from("growth_ai_messages").update({ analysis: { prompt: b.prompt.slice(0, 4000) } }).eq("id", b.group_id).eq("user_id", uid);
        return json({ src: signed.signedUrl, storage_path: path, credits: await status() });
      } catch (err: any) {
        console.error("growth-ai image save", err?.message);
        await admin.storage.from(BUCKET).remove([path]).catch(() => {});
        return json({ error: SAVE_FAILED, code: "image_save_failed", retryable: true, credits: await status() }, 500);
      }
    }
    if (b.action === "polish") {
      const raw = String(b.text || "").slice(0, 4000);
      if (!raw.trim()) return json({ text: "" });
      const { text } = await metered({ action: "polish", model: POLISH_MODEL }, () => completeInferenceMetered({ model: POLISH_MODEL, max_tokens: 1200, messages: [{ role: "system", content: "You clean voice-dictation transcripts. Keep every word and the exact meaning and language; only fix spelling, punctuation, capitalisation and obvious recognition errors, and add line breaks where natural. Never add, remove or rephrase ideas. Return only the cleaned text." }, { role: "user", content: raw }] }));
      return json({ text: String(text || raw).trim(), credits: await status() });
    }

    // send
    let threadId = b.thread_id || null;
    if (!threadId) {
      const { data: t, error } = await sb.from("growth_ai_threads").insert({ user_id: uid, order_id: b.order_id || null, title: b.message.slice(0, 80) }).select("id").single();
      if (error) throw error;
      threadId = t.id;
    }
    const meta = b.attachments.map((a) => ({ name: a.name, type: a.type }));
    await sb.from("growth_ai_messages").insert({ thread_id: threadId, user_id: uid, role: "user", content: b.message, attachments: meta });
    if (b.image_group_id) await imageGroup(admin, b.image_group_id, threadId, uid, true);
    const [{ data: hist }, { memory, orderId: memOrder, owner, brandTerms }] = await Promise.all([
      sb.from("growth_ai_messages").select("role,content").eq("thread_id", threadId).order("created_at", { ascending: false }).limit(HISTORY + 6),
      buildClientMemory(sb, uid, b.order_id || null, b.brand),
    ]);
    // Prefix order = most stable first (rules → memory → request notes) so the cache covers the most.
    // Opportunities are read from the private store only on an explicit request (never automatically).
    let opp = "";
    if (memOrder && wantsOpportunities(b.message)) {
      const row = await refreshOpportunities(admin, memOrder, owner, brandTerms).catch((e) => { console.error("growth-ai opportunities", e?.message); return null; });
      opp = `\n\n# Opportunities (requested by the user)\n${opportunitiesText(row)}`;
    }
    const system = `${RULES}\n\n# Client memory\n${memory}\n\n# This request\n${requestNotes(b)}${opp}`;
    const past = (hist || []).reverse().filter((m) => m.content).slice(0, -1).slice(-HISTORY).map((m) => ({ role: m.role, content: m.content }));
    const files = b.attachments.map((a) => a.text ? { type: "text", text: `Attached file ${a.name}:\n${a.text}` } : a.data_url?.startsWith("data:image/") ? { type: "image_url", image_url: { url: a.data_url } } : { type: "text", text: `Attached file ${a.name} (${a.type}) could not be read as text.` });
    const userMsg = files.length ? { role: "user", content: [{ type: "text", text: b.message }, ...files] } : { role: "user", content: b.message };
    const chatModel = b.effort === "deep" ? DEEP_MODEL : CHAT_MODEL;
    const callMeta = { action: "chat", model: chatModel, mode: b.mode, effort: b.effort, thread: threadId };
    const { text: answer, billing, ledger } = await metered(callMeta, () => completeInferenceMetered({ model: chatModel, max_tokens: b.effort === "deep" ? 6000 : 3600, messages: [{ role: "system", content: system }, ...past, userMsg] }, 45000, { cacheSession: `growth:${threadId}` }));
    if (!answer) throw Object.assign(new Error("The model returned an empty answer."), { code: "provider_error" });
    // Creation lines become creation cards (stored on the message, so they survive a reload); the text keeps only the reply.
    const { reply, launches } = parseLaunches(answer);
    const wallet_after = await status();
    const usage = { mode: b.mode, effort: b.effort, model_setting: b.model, model: chatModel, ledger_id: ledger.ledger_id || null, status: billing.status, cost_usd: billing.costUsd, charge_credits: Number((wallet_after.unlimited ? ledger.charge : ledger.credits) ?? 0), credits: Number(ledger.credits || 0), unlimited: !!wallet_after.unlimited, ...(launches.length ? { launches } : {}) };
    const { data: m, error } = await sb.from("growth_ai_messages").insert({ thread_id: threadId, user_id: uid, role: "assistant", content: reply, model: chatModel, usage }).select("id,role,content,model,usage,created_at,attachments").single();
    if (error) throw error;
    await sb.from("growth_ai_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId);
    return json({ thread_id: threadId, message: m, credits: wallet_after });
  } catch (e: any) {
    console.error("growth-ai", e?.code, e?.message);
    const code = e?.code || "server_error";
    return json({ error: e?.message || "Something went wrong", code, retryable: false }, e?.status || (code === "provider_not_connected" ? 503 : code === "rate_limited" ? 429 : 500));
  } finally {
    // The real charge is already on the ledger (metered records before returning), so the reservation can go.
    if (release) await release().catch(() => {});
  }
});

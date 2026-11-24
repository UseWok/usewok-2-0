// Documentation agent behind a private access code (usewok.com/mcp).
// The code is checked server-side only; a short-lived signed pass is returned to the browser.
// Every edit goes through the audited administrative documentation service.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { generateText, stepCountIs, tool } from "npm:ai";
import { z } from "npm:zod@3.25.76";
import { createCheaperProvider } from "../_shared/cheaper-provider.ts";
import { runAdminService, serverDb } from "../_shared/admin-service.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const enc = new TextEncoder();
const PASS_TTL_MS = 12 * 60 * 60 * 1000;
const failures = new Map<string, { n: number; until: number }>();

async function hmac(value: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(Deno.env.get("DOCS_AGENT_SIGNING_KEY") || ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(value))), (b) => b.toString(16).padStart(2, "0")).join("");
}
function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function issuePass() { const exp = String(Date.now() + PASS_TTL_MS); return `${exp}.${await hmac(`docs-agent:${exp}`)}`; }
async function validPass(pass: unknown) {
  if (typeof pass !== "string") return false;
  const [exp, sig] = pass.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return sameText(sig, await hmac(`docs-agent:${exp}`));
}

// The docs keep the app's own design: content is Markdown only.
const FORBIDDEN = /<\s*(style|script|iframe|link|div|span|font)\b|\sstyle\s*=|\sclass(Name)?\s*=|<\s*\/?\s*html/i;
function guardDesign(value: unknown) {
  const text = JSON.stringify(value ?? "");
  if (FORBIDDEN.test(text)) throw new Error("Design is fixed: write plain Markdown only (no HTML tags, styles, classes or scripts).");
}

const SYSTEM = [
  "You are UseWok's documentation agent. You manage the whole documentation at docs.usewok.com through tools: list, read, create, edit, rename, publish, unpublish/delete and reorder pages.",
  "Always start by listing or reading the pages you will touch, then act, then read back to confirm. Never invent that something succeeded: report the tool result.",
  "Prefer docs_edit for small changes (find/replace, append, prepend, replace_section). Use docs_save to create a page or rewrite it fully.",
  "Saved changes are drafts until docs_publish is called. Publish only when the user asks to publish or clearly wants changes live.",
  "Delete pages only when the user explicitly asks.",
  "The design is fixed by the app: write plain Markdown only (headings, lists, links, images, tables, code, quotes). Never write HTML, inline styles, classes, colors or custom layouts.",
  "Slugs are lowercase words separated by hyphens. Answer in the user's language, briefly, listing what changed.",
].join(" ");

async function actorId(db: ReturnType<typeof serverDb>) {
  const { data, error } = await db.from("user_roles").select("user_id").eq("role", "admin").order("user_id").limit(1).maybeSingle();
  if (error || !data) throw new Error("No administrator is configured.");
  return data.user_id as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }

  if (body?.action === "unlock") {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const f = failures.get(ip);
    if (f && f.until > Date.now()) return json({ error: "Too many attempts. Wait a few minutes." }, 429);
    const expected = Deno.env.get("DOCS_AGENT_CODE") || "";
    const code = typeof body.code === "string" ? body.code : "";
    if (!expected || !sameText(code, expected)) {
      const n = (f?.n || 0) + 1;
      failures.set(ip, { n, until: n >= 5 ? Date.now() + 10 * 60 * 1000 : 0 });
      await new Promise((r) => setTimeout(r, 600));
      return json({ error: "Wrong code." }, 401);
    }
    failures.delete(ip);
    return json({ pass: await issuePass() });
  }

  // Direct editor operations used by the /mcp page (operated by a person or their own browsing assistant).
  if (body?.action === "docs") {
    if (!(await validPass(body.pass))) return json({ error: "Enter the access code again." }, 401);
    const OPS = ["docs.list", "docs.read", "docs.save", "docs.edit", "docs.publish", "docs.delete", "docs.reorder"];
    const op = String(body.op || "");
    if (!OPS.includes(op)) return json({ error: `Unknown operation. Use one of: ${OPS.join(", ")}` }, 400);
    const input = body.input && typeof body.input === "object" ? body.input : {};
    try {
      if (op !== "docs.list" && op !== "docs.read") guardDesign(input);
      const db = serverDb();
      const principal = { actorId: await actorId(db), agentKeyId: null };
      return json({ result: await runAdminService(db, principal, op, input) });
    } catch (e) {
      const s = Number((e as any)?.status || 400);
      return json({ error: (e as Error).message || "Failed.", details: (e as any)?.details }, s >= 400 && s < 600 ? s : 400);
    }
  }

  if (body?.action !== "chat") return json({ error: "Unknown action." }, 400);
  if (!(await validPass(body.pass))) return json({ error: "Enter the access code again." }, 401);
  const parsed = z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(20000) })).min(1).max(40).safeParse(body.messages);
  if (!parsed.success) return json({ error: "Invalid conversation." }, 400);

  const apiKey = Deno.env.get("CHEAPER_INFERENCE_API_KEY");
  if (!apiKey) return json({ error: "The agent is not configured." }, 500);
  const db = serverDb();
  let principal: { actorId: string; agentKeyId: null };
  try { principal = { actorId: await actorId(db), agentKeyId: null }; } catch (e) { return json({ error: (e as Error).message }, 500); }

  const log: { tool: string; ok: boolean; detail: string }[] = [];
  const run = (name: string, action: string) => async (input: any) => {
    try {
      if (action !== "docs.list" && action !== "docs.read") guardDesign(input);
      const out = await runAdminService(db, principal, action, input);
      log.push({ tool: name, ok: true, detail: input?.slug || input?.title || "" });
      return out;
    } catch (e) {
      const message = (e as Error).message || "Failed.";
      log.push({ tool: name, ok: false, detail: message.slice(0, 200) });
      return { error: message };
    }
  };
  const slug = z.string().describe("Page slug, e.g. getting-started");
  const tools = {
    docs_list: tool({ description: "List every documentation page with id, slug, title, status, revision and order.", inputSchema: z.object({}), execute: run("docs_list", "docs.list") }),
    docs_read: tool({ description: "Read one page (latest revision) by slug.", inputSchema: z.object({ slug }), execute: run("docs_read", "docs.read") }),
    docs_edit: tool({
      description: "Apply small edits to a page's latest revision (saved as draft). Edits: {find,replace,all?} | {append} | {prepend} | {replace_section: heading text, content}. Optional new title.",
      inputSchema: z.object({ slug, title: z.string().optional(), edits: z.array(z.object({ find: z.string().optional(), replace: z.string().optional(), all: z.boolean().optional(), append: z.string().optional(), prepend: z.string().optional(), replace_section: z.string().optional(), content: z.string().optional() })).min(1) }),
      execute: async (input: any) => run("docs_edit", "docs.edit")({ ...input, edits: input.edits.map((e: any) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined))) }),
    }),
    docs_save: tool({ description: "Create a page or replace its full Markdown content (draft).", inputSchema: z.object({ slug, title: z.string(), content: z.string() }), execute: run("docs_save", "docs.save") }),
    docs_publish: tool({ description: "Publish a page's latest draft so it is live.", inputSchema: z.object({ slug }), execute: run("docs_publish", "docs.publish") }),
    docs_delete: tool({ description: "Delete a page. Only when the user explicitly asks.", inputSchema: z.object({ slug }), execute: run("docs_delete", "docs.delete") }),
    docs_reorder: tool({ description: "Set the sidebar order with the full list of page ids, first to last.", inputSchema: z.object({ order: z.array(z.object({ id: z.string() })).min(1) }), execute: run("docs_reorder", "docs.reorder") }),
  };

  try {
    const provider = createCheaperProvider(apiKey);
    const result = await generateText({
      model: provider.responses("gpt-6-astra"),
      maxRetries: 0,
      system: SYSTEM,
      messages: parsed.data,
      tools,
      stopWhen: stepCountIs(16),
      providerOptions: { openai: { reasoningEffort: "low", store: false } },
    });
    return json({ reply: result.text?.trim() || "Done.", actions: log });
  } catch (e) {
    const s = Number((e as any)?.statusCode || (e as any)?.status || 500);
    const msg = s === 402 ? "Cheaper Inference balance is insufficient." : s === 429 ? "Cheaper Inference is rate limited. Wait before retrying." : "Cheaper Inference could not finish. No alternative provider was used.";
    console.error("docs-agent failed", s, (e as Error).message);
    return json({ error: msg, actions: log }, s >= 400 && s < 600 ? s : 500);
  }
});

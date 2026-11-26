// Support conversations (bottom-right messenger and the admin inbox).
// Only server code touches the tables; every caller is identified by its validated bearer token.
import { SUPPORT_IDENTITIES, type SupportIdentity } from "@/lib/support-identities";

export type SupportCaller = { id: string; email: string; name: string; admin: boolean };

export async function supportCaller(request: Request): Promise<SupportCaller | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  const [{ data: role }, { data: profile }] = await Promise.all([
    supabaseAdmin.from("user_roles").select("role").eq("user_id", data.user.id).eq("role", "admin").maybeSingle(),
    supabaseAdmin.from("profiles").select("display_name").eq("id", data.user.id).maybeSingle(),
  ]);
  const email = data.user.email ?? "";
  return { id: data.user.id, email, name: profile?.display_name || email.split("@")[0] || "", admin: !!role };
}

export type SupportFile = { n: string; img?: string };

function remoteImage(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    return url.hostname === "klipy.com" || url.hostname.endsWith(".klipy.com") || url.hostname === "giphy.com" || url.hostname.endsWith(".giphy.com");
  } catch {
    return false;
  }
}

// Small inline images and provider-hosted GIFs only; arbitrary remote URLs are never persisted.
export function cleanFiles(raw: unknown): SupportFile[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 4).flatMap((f) => {
    if (!f || typeof f !== "object") return [];
    const o = f as Record<string, unknown>;
    const n = typeof o["n"] === "string" ? o["n"].slice(0, 120) : "";
    if (!n) return [];
    const img = typeof o["img"] === "string" ? o["img"] : "";
    const valid = (/^data:image\/(jpeg|png|webp);base64,/.test(img) && img.length <= 400_000) || (img.length <= 2000 && remoteImage(img));
    return [valid ? { n, img } : { n }];
  });
}

export async function listThreads(filter: { userId?: string }, limit = 50) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let q = supabaseAdmin.from("support_threads").select("id, user_id, email, name, last_sender, admin_unread, created_at, updated_at").order("updated_at", { ascending: false }).limit(limit);
  if (filter.userId) q = q.eq("user_id", filter.userId);
  const { data: threads, error } = await q;
  if (error) throw error;
  const ids = (threads ?? []).map((t) => t.id);
  const { data: msgs, error: mErr } = ids.length
    ? await supabaseAdmin.from("support_messages").select("id, thread_id, sender, author, body, files, created_at, sender_identity, avatar_url, kind").in("thread_id", ids).order("created_at", { ascending: true })
    : { data: [], error: null };
  if (mErr) throw mErr;
  return (threads ?? []).map((t) => ({ ...t, messages: (msgs ?? []).filter((m) => m.thread_id === t.id) }));
}

export async function addMessage(opts: { threadId: string | null; caller: SupportCaller; sender: "user" | "admin"; body: string; files: SupportFile[]; identity?: SupportIdentity }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let threadId = opts.threadId;
  const now = new Date().toISOString();
  if (threadId) {
    let q = supabaseAdmin.from("support_threads").select("id").eq("id", threadId);
    // A customer can only write into their own conversation.
    if (opts.sender === "user") q = q.eq("user_id", opts.caller.id);
    const { data } = await q.maybeSingle();
    if (!data) return null;
  } else {
    if (opts.sender !== "user") return null;
    const { data, error } = await supabaseAdmin.from("support_threads")
      .insert({ user_id: opts.caller.id, email: opts.caller.email, name: opts.caller.name }).select("id").single();
    if (error) throw error;
    threadId = data.id;
  }
  const identity = opts.sender === "admin" ? (opts.identity ?? "team") : null;
  const presentation = identity ? SUPPORT_IDENTITIES[identity] : null;
  const avatar = presentation ? absolute(presentation.avatar) : null;
  // First reply from a new identity: a persisted "Joined the conversation" event precedes it.
  if (identity) {
    const { data: lastAdmin } = await supabaseAdmin.from("support_messages").select("sender_identity").eq("thread_id", threadId!).eq("sender", "admin").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!lastAdmin || lastAdmin.sender_identity !== identity) {
      const { error: evErr } = await supabaseAdmin.from("support_messages").insert({
        thread_id: threadId, sender: "admin", kind: "joined", author: presentation!.author, body: "", files: [],
        sender_identity: identity, avatar_url: avatar, created_at: new Date(Date.now() - 1).toISOString(),
      });
      if (evErr) throw evErr;
    }
  }
  const { error } = await supabaseAdmin.from("support_messages").insert({
    thread_id: threadId,
    sender: opts.sender,
    author: presentation?.author ?? opts.caller.name,
    body: opts.body,
    files: opts.files,
    sender_identity: identity,
    avatar_url: avatar,
  });
  if (error) throw error;
  if (identity) await emailReply(threadId!, identity, opts.body, opts.files).catch((e) => console.error("support reply email failed", e));
  await supabaseAdmin.from("support_threads").update({ updated_at: now, last_sender: opts.sender, admin_unread: opts.sender === "user" }).eq("id", threadId);
  return threadId;
}

const SITE = "https://usewok.com";
function absolute(u: string): string { return /^https?:\/\//.test(u) ? u : SITE + u; }

// One email per agent reply: only that reply, subject "Re: <customer's first message>".
async function emailReply(threadId: string, identity: SupportIdentity, body: string, files: SupportFile[]) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data: thread }, { data: first }] = await Promise.all([
    supabaseAdmin.from("support_threads").select("email").eq("id", threadId).maybeSingle(),
    supabaseAdmin.from("support_messages").select("body, files").eq("thread_id", threadId).eq("sender", "user").order("created_at", { ascending: true }).limit(1).maybeSingle(),
  ]);
  if (!thread?.email) return;
  const firstFiles = (first?.files as SupportFile[] | null) ?? [];
  const firstMessage = (first?.body || firstFiles.map((f) => f.n).join(", ") || "Your conversation with UseWok").trim();
  const p = SUPPORT_IDENTITIES[identity];
  const images = files.map((f) => f.img).filter((u): u is string => !!u && /^https:\/\//.test(u));
  const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
  await sendTemplateEmail("support-reply", thread.email, {
    templateData: { firstMessage, agentName: p.author, agentAvatar: absolute(p.avatar), replyText: body, imageUrls: images, workspaceUrl: SITE + "/workspace", logoUrl: SITE + "/logo.png" },
    idempotencyKey: `support-reply-${threadId}-${Date.now()}`,
    fromName: identity === "founder" ? "Antoine de UseWok" : "UseWok Team",
    fromLocal: "contact",
    replyTo: "contact@usewok.com",
  });
}

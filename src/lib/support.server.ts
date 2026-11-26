// Support conversations (bottom-right messenger and the admin inbox).
// Only server code touches the tables; every caller is identified by its validated bearer token.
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

// Small inline images only (the messenger already shrinks them to 720 px JPEG).
export function cleanFiles(raw: unknown): SupportFile[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 4).flatMap((f) => {
    if (!f || typeof f !== "object") return [];
    const o = f as Record<string, unknown>;
    const n = typeof o["n"] === "string" ? o["n"].slice(0, 120) : "";
    if (!n) return [];
    const raw = typeof o["img"] === "string" ? o["img"] : "";
    // a shrunk picture from the messenger, or a GIF link from the picker
    const img = (/^data:image\/(jpeg|png|webp);base64,/.test(raw) && raw.length <= 400_000) || (/^https:\/\/[^\s"'<>]+$/.test(raw) && raw.length <= 2000) ? raw : undefined;
    return [img ? { n, img } : { n }];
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
    ? await supabaseAdmin.from("support_messages").select("id, thread_id, sender, author, body, files, created_at").in("thread_id", ids).order("created_at", { ascending: true })
    : { data: [], error: null };
  if (mErr) throw mErr;
  return (threads ?? []).map((t) => ({ ...t, messages: (msgs ?? []).filter((m) => m.thread_id === t.id) }));
}

export async function addMessage(opts: { threadId: string | null; caller: SupportCaller; sender: "user" | "admin"; body: string; files: SupportFile[] }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let threadId = opts.threadId;
  const now = new Date().toISOString();
  if (threadId) {
    let q = supabaseAdmin.from("support_threads").select("id").eq("id", threadId);
    // a customer can only write into their own conversation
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
  const { error } = await supabaseAdmin.from("support_messages").insert({
    thread_id: threadId, sender: opts.sender, author: opts.sender === "admin" ? (opts.caller.name || "UseWok") : opts.caller.name,
    body: opts.body, files: opts.files,
  });
  if (error) throw error;
  await supabaseAdmin.from("support_threads").update({ updated_at: now, last_sender: opts.sender, admin_unread: opts.sender === "user" }).eq("id", threadId);
  return threadId;
}

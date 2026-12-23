// Shared by the visitor messenger (/api/support) and the admin inbox (/api/admin/support).
// Conversations are SupportThread records with their messages embedded.

const FOUNDER_AVATAR = "/ic/antoine.jpg";
export const IDENTITIES = {
  founder: { author: "Antoine Valton", avatar: FOUNDER_AVATAR },
  team: { author: "UseWok Team", avatar: "/logo.png" },
};

export const threadsDb = (context) => context.getBase44().asServiceRole.entities.SupportThread;

function messageId() {
  return crypto.randomUUID();
}

// Older messages may carry an avatar from the previous host, which no longer exists.
function cleanAvatar(url) {
  if (!url) return "";
  return /\/__l5e\/|antoine/i.test(url) ? FOUNDER_AVATAR : url;
}

export function shapeMessages(messages) {
  return (messages || []).map((m, i) => ({
    id: m.id || `m${i}`,
    sender: m.sender,
    author: m.author || "",
    body: m.body || "",
    kind: m.kind || "message",
    files: m.files || [],
    created_at: m.created_at,
    avatar_url: m.sender === "admin" ? cleanAvatar(m.avatar_url) || "/logo.png" : "",
  }));
}

export function adminUnread(t) {
  const msgs = (t.messages || []).filter((m) => m.kind !== "joined");
  const last = msgs[msgs.length - 1];
  if (!last || last.sender !== "user") return false;
  return !t.admin_read_at || Date.parse(last.created_at) > Date.parse(t.admin_read_at);
}

export function userMessage(author, body, files) {
  return { id: messageId(), sender: "user", author, body, files, created_at: new Date().toISOString() };
}

// An admin reply; a reply under a new identity is preceded by a "joined the conversation" event.
export function adminMessages(thread, identityKey, body, files) {
  const identity = IDENTITIES[identityKey] ? identityKey : "team";
  const who = IDENTITIES[identity];
  const now = Date.now();
  const lastAdmin = [...(thread.messages || [])].reverse().find((m) => m.sender === "admin");
  const out = [];
  if (!lastAdmin || lastAdmin.sender_identity !== identity) {
    out.push({ id: messageId(), sender: "admin", kind: "joined", author: who.author, body: "", files: [], sender_identity: identity, avatar_url: who.avatar, created_at: new Date(now - 1).toISOString() });
  }
  out.push({ id: messageId(), sender: "admin", author: who.author, body, files, sender_identity: identity, avatar_url: who.avatar, created_at: new Date(now).toISOString() });
  return out;
}
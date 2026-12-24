// The data and account client the app's server code receives from `context.getBase44()`, on Lovable Cloud.
// Records live in public.app_records (one JSON document per row) and sign-ins in public.app_sessions;
// both tables are closed to browsers, so every access rule is enforced here before the database is touched.

export const SITE_ORIGIN = "https://usewok.com";
const BUILT_IN = new Set(["id", "created_date", "updated_date", "created_by", "created_by_id"]);
const COLUMNS = new Set(["id", "created_date", "updated_date", "created_by"]);
const PAGE = 1000;
const SCAN_CAP = 20000;
const DEFAULT_LIMIT = 5000;

// Who may read each kind of record without the service role. Everything not listed is for administrators only;
// writing is always for administrators only.
const READ_RULES = { IntegrationGuide: "public", AccountSession: "own" };

export function httpError(status, message) {
  return Object.assign(new Error(message), { status, data: { message } });
}

let adminClient;
export async function cloudAdmin() {
  if (adminClient) return adminClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw httpError(503, "The backend is not configured.");
  const { createClient } = await import("@supabase/supabase-js");
  adminClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        // The new API keys are opaque strings, not bearer tokens.
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  return adminClient;
}

export async function tokenHash(token) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`uw-session|${token}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function bearerOf(request) {
  return /^Bearer +(\S+)$/i.exec(request?.headers?.get("authorization") || "")?.[1] || "";
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
}

const iso = (value) => (value ? new Date(value).toISOString() : value);

function toRecord(row) {
  return { ...row.data, id: row.id, created_date: iso(row.created_date), updated_date: iso(row.updated_date), created_by: row.created_by, created_by_id: row.created_by_id };
}

function cleanData(input) {
  const data = {};
  for (const [key, value] of Object.entries(input || {})) if (!BUILT_IN.has(key) && value !== undefined) data[key] = value;
  return data;
}

function failed(error, what) {
  console.error(`[cloud] ${what}: ${error.message}`);
  return httpError(500, "The request could not be completed.");
}

/* ---------- matching ---------- */

const isOps = (cond) => !!cond && typeof cond === "object" && !Array.isArray(cond) && Object.keys(cond).some((k) => k[0] === "$");
const read = (record, path) => path.split(".").reduce((value, key) => (value == null ? undefined : value[key]), record);
const same = (a, b) => (a === b ? true : a == null && b == null ? true : typeof a === "object" && typeof b === "object" && a && b ? JSON.stringify(a) === JSON.stringify(b) : false);
const equal = (value, wanted) => same(value, wanted) || (Array.isArray(value) && !Array.isArray(wanted) && value.some((item) => same(item, wanted)));

function compare(a, b) {
  if (a == null || b == null) return a == null ? (b == null ? 0 : -1) : 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  const x = String(a), y = String(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

function test(op, value, wanted) {
  switch (op) {
    case "$eq": return equal(value, wanted);
    case "$ne": return !equal(value, wanted);
    case "$in": return Array.isArray(wanted) && wanted.some((item) => equal(value, item));
    case "$nin": return !Array.isArray(wanted) || !wanted.some((item) => equal(value, item));
    case "$gt": return value != null && compare(value, wanted) > 0;
    case "$gte": return value != null && compare(value, wanted) >= 0;
    case "$lt": return value != null && compare(value, wanted) < 0;
    case "$lte": return value != null && compare(value, wanted) <= 0;
    case "$exists": return (value !== undefined && value !== null) === !!wanted;
    case "$regex": try { return new RegExp(wanted).test(String(value ?? "")); } catch { return false; }
    default: return false;
  }
}

export function matches(record, query) {
  for (const [key, cond] of Object.entries(query || {})) {
    if (key === "$or") { if (!Array.isArray(cond) || !cond.some((part) => matches(record, part))) return false; continue; }
    if (key === "$and") { if (!Array.isArray(cond) || !cond.every((part) => matches(record, part))) return false; continue; }
    const value = read(record, key);
    if (isOps(cond)) { for (const [op, wanted] of Object.entries(cond)) if (!test(op, value, wanted)) return false; }
    else if (!equal(value, cond)) return false;
  }
  return true;
}

// Narrows the database read with every condition the database can check exactly; `exact` says nothing is left over.
function narrow(builder, query) {
  let exact = true;
  for (const [key, cond] of Object.entries(query || {})) {
    if (key[0] === "$" || key.includes(".")) { exact = false; continue; }
    const column = COLUMNS.has(key);
    if (typeof cond === "string") { builder = column ? builder.eq(key, cond) : builder.eq(`data->>${key}`, cond); continue; }
    if (!column && (typeof cond === "boolean" || typeof cond === "number")) { builder = builder.contains("data", { [key]: cond }); continue; }
    if (isOps(cond)) {
      const ops = Object.entries(cond);
      const strings = (list) => Array.isArray(list) && list.length > 0 && list.every((item) => typeof item === "string");
      if (ops.length === 1 && ops[0][0] === "$in" && strings(ops[0][1])) { builder = column ? builder.in(key, ops[0][1]) : builder.in(`data->>${key}`, ops[0][1]); continue; }
      if (column && key !== "id" && key !== "created_by" && ops.every(([op, v]) => ["$gt", "$gte", "$lt", "$lte"].includes(op) && typeof v === "string")) {
        for (const [op, v] of ops) builder = builder[op.slice(1)](key, v);
        continue;
      }
    }
    exact = false;
  }
  return { builder, exact };
}

function sortSpec(sort) {
  const text = typeof sort === "string" && sort ? sort : "-created_date";
  const desc = text[0] === "-";
  return { field: text.replace(/^[-+]/, ""), desc };
}

async function search(entity, query, { sort, limit, skip = 0 } = {}) {
  const db = await cloudAdmin();
  const { field, desc } = sortSpec(sort);
  const take = Math.max(0, Math.min(Number.isFinite(limit) ? limit : DEFAULT_LIMIT, SCAN_CAP));
  const base = () => narrow(db.from("app_records").select("*").eq("entity", entity), query);
  const inDatabase = field === "created_date" || field === "updated_date";

  if (base().exact && inDatabase) {
    const rows = [];
    for (let from = skip; rows.length < take; from += PAGE) {
      const to = Math.min(from + PAGE, skip + take) - 1;
      const { data, error } = await base().builder.order(field, { ascending: !desc }).order("id").range(from, to);
      if (error) throw failed(error, `read ${entity}`);
      rows.push(...data);
      if (data.length < to - from + 1) break;
    }
    return rows.map(toRecord);
  }

  const found = [];
  for (let from = 0; from < SCAN_CAP; from += PAGE) {
    const { data, error } = await base().builder.order("created_date", { ascending: false }).order("id").range(from, from + PAGE - 1);
    if (error) throw failed(error, `read ${entity}`);
    for (const row of data) { const record = toRecord(row); if (matches(record, query)) found.push(record); }
    if (data.length < PAGE) break;
  }
  found.sort((a, b) => (desc ? -1 : 1) * compare(read(a, field), read(b, field)) || compare(b.created_date, a.created_date));
  return found.slice(skip, skip + take);
}

async function total(entity, query) {
  const db = await cloudAdmin();
  const narrowed = narrow(db.from("app_records").select("id", { count: "exact", head: true }).eq("entity", entity), query);
  if (!narrowed.exact) return (await search(entity, query, { limit: SCAN_CAP })).length;
  const { count, error } = await narrowed.builder;
  if (error) throw failed(error, `count ${entity}`);
  return count || 0;
}

async function patch(entity, id, set, unset, expect) {
  const db = await cloudAdmin();
  const { data, error } = await db.rpc("app_record_patch", { _entity: entity, _id: String(id), _set: cleanData(set), _unset: unset?.length ? unset : null, _expect: expect || null });
  if (error) throw failed(error, `update ${entity}`);
  return data?.[0] ? toRecord(data[0]) : null;
}

/* ---------- accounts ---------- */

function toUser(row) {
  const meta = row.user_metadata || {};
  return {
    id: row.id,
    email: row.email || "",
    full_name: meta.full_name || meta.name || "",
    role: row.admin ? "admin" : "user",
    created_date: iso(row.created_at),
    is_verified: true,
    user_metadata: meta,
    app_metadata: row.app_metadata || {},
    picture: meta.avatar_url || meta.picture || "",
  };
}

// The built-in account list. Only the operations the app uses.
function userStore() {
  const list = async () => {
    const db = await cloudAdmin();
    const { data, error } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) throw failed(error, "list accounts");
    return data.users.map((u) => toUser({ id: u.id, email: u.email, created_at: u.created_at, user_metadata: u.user_metadata, app_metadata: u.app_metadata, admin: false }));
  };
  return {
    list,
    filter: async (query) => (await list()).filter((user) => matches(user, query)),
    get: async (id) => {
      const db = await cloudAdmin();
      const { data, error } = await db.auth.admin.getUserById(String(id));
      if (error || !data?.user) throw httpError(404, "Not found");
      const u = data.user;
      return toUser({ id: u.id, email: u.email, created_at: u.created_at, user_metadata: u.user_metadata, app_metadata: u.app_metadata, admin: false });
    },
    delete: async (id) => {
      const db = await cloudAdmin();
      await db.from("app_sessions").delete().eq("user_id", String(id));
      const { error } = await db.auth.admin.deleteUser(String(id));
      if (error) throw failed(error, "delete account");
      return { deleted: 1 };
    },
  };
}

/* ---------- one kind of record ---------- */

function store(entity, access) {
  // access.read / access.write resolve to "all", "own" or false for the caller.
  const scope = async (query) => {
    const allowed = await access.read(entity);
    if (allowed === "all") return query || {};
    if (!allowed) return null;
    return query?.user_id === undefined ? { ...query, user_id: allowed.own } : { $and: [query, { user_id: allowed.own }] };
  };
  const writable = async () => {
    if (!(await access.write(entity))) throw httpError(403, "Forbidden");
  };
  const options = (a, b, c) => (a && typeof a === "object" ? { sort: a.sort, limit: a.limit, skip: a.cursor ? Number(atob(String(a.cursor))) || 0 : a.skip, paged: true } : { sort: a, limit: b, skip: c, paged: false });
  const run = async (query, opts) => {
    const scoped = await scope(query);
    const skip = Math.max(0, Number(opts.skip) || 0);
    if (!opts.paged) return scoped ? search(entity, scoped, { sort: opts.sort, limit: opts.limit, skip }) : [];
    const limit = Math.max(1, Math.min(Number(opts.limit) || 50, PAGE));
    const items = scoped ? await search(entity, scoped, { sort: opts.sort, limit: limit + 1, skip }) : [];
    const more = items.length > limit;
    return { items: items.slice(0, limit), has_more: more, next_cursor: more ? btoa(String(skip + limit)) : null };
  };
  const api = {
    list: (sort, limit, skip) => run({}, options(sort, limit, skip)),
    filter: (query, sort, limit, skip) => run(query, options(sort, limit, skip)),
    count: async (query) => { const scoped = await scope(query); return scoped ? total(entity, scoped) : 0; },
    get: async (id) => {
      const scoped = await scope({ id: String(id) });
      const [record] = scoped ? await search(entity, scoped, { limit: 1 }) : [];
      if (!record) throw httpError(404, "Not found");
      return record;
    },
    create: async (data) => (await api.bulkCreate([data]))[0],
    bulkCreate: async (list) => {
      await writable();
      if (!Array.isArray(list) || !list.length) return [];
      const db = await cloudAdmin();
      const actor = await access.actor();
      const rows = list.map((data) => ({ id: newId(), entity, data: cleanData(data), created_by: actor?.email || null, created_by_id: actor?.id || null }));
      const saved = [];
      for (let i = 0; i < rows.length; i += 500) {
        const { data, error } = await db.from("app_records").insert(rows.slice(i, i + 500)).select("*");
        if (error) throw failed(error, `create ${entity}`);
        saved.push(...data);
      }
      const order = new Map(rows.map((row, index) => [row.id, index]));
      return saved.sort((a, b) => order.get(a.id) - order.get(b.id)).map(toRecord);
    },
    update: async (id, data) => {
      await writable();
      const record = await patch(entity, id, data);
      if (!record) throw httpError(404, "Not found");
      return record;
    },
    bulkUpdate: async (list) => {
      await writable();
      const out = [];
      for (const { id, ...data } of list || []) { const record = await patch(entity, id, data); if (record) out.push(record); }
      return out;
    },
    // Changes every matching record. Each change applies only if the record still holds the values it was matched on,
    // so two callers racing for the same record cannot both win.
    updateMany: async (query, change) => {
      await writable();
      const set = change?.$set || (change && !change.$unset ? change : {});
      const unset = Object.keys(change?.$unset || {});
      const found = await search(entity, query || {}, { limit: 500 });
      let updated = 0;
      for (const record of found) {
        const expect = {};
        for (const key of Object.keys(query || {})) if (key[0] !== "$" && !key.includes(".") && !BUILT_IN.has(key) && record[key] !== undefined) expect[key] = record[key];
        if (await patch(entity, record.id, set, unset, Object.keys(expect).length ? expect : null)) updated += 1;
      }
      return { updated, matched: found.length, has_more: false };
    },
    delete: async (id) => {
      await writable();
      const db = await cloudAdmin();
      const { error } = await db.from("app_records").delete().eq("entity", entity).eq("id", String(id));
      if (error) throw failed(error, `delete ${entity}`);
      return { deleted: 1 };
    },
    deleteMany: async (query) => {
      await writable();
      const db = await cloudAdmin();
      let deleted = 0;
      for (;;) {
        const ids = (await search(entity, query || {}, { limit: 500 })).map((record) => record.id);
        if (!ids.length) break;
        const { error } = await db.from("app_records").delete().eq("entity", entity).in("id", ids);
        if (error) throw failed(error, `delete ${entity}`);
        deleted += ids.length;
        if (ids.length < 500) break;
      }
      return { deleted };
    },
    subscribe: () => () => {},
  };
  return api;
}

const stores = (access) => new Proxy({}, { get: (cache, name) => (typeof name !== "string" ? undefined : (cache[name] ||= name === "User" && access.service ? userStore() : store(name, access))) });

/* ---------- files and email ---------- */

const MEDIA_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

function core(E) {
  const unavailable = (name) => async () => { throw httpError(501, `${name} is not connected yet.`); };
  return {
    // Kept in the private media bucket and served from the site's own /media/ address.
    UploadPublicFile: async ({ file }) => {
      const type = String(file?.type || "").split(";")[0].trim().toLowerCase();
      const ext = MEDIA_TYPES[type];
      if (!ext) throw httpError(415, "Unsupported file type (PNG, JPG, WebP, GIF, AVIF, MP4, WebM, MOV).");
      const bytes = await file.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > 50 * 1024 * 1024) throw httpError(413, "The file is empty or larger than 50 MB.");
      const name = `${crypto.randomUUID()}.${ext}`;
      const db = await cloudAdmin();
      const { error } = await db.storage.from("site-media").upload(name, bytes, { contentType: type, upsert: false });
      if (error) throw failed(error, "upload");
      return { file_url: `${SITE_ORIGIN}/media/${name}` };
    },
    SendEmail: async (message) => (await import("@/cloud/email.server")).sendAppEmail(message),
    UploadPrivateFile: unavailable("Private file storage"),
    TranscribeAudio: unavailable("Voice transcription"),
    // Runs on the owner's own AI provider, with the model chosen for the assistant in the administration.
    InvokeLLM: async ({ prompt, response_json_schema: schema }) => {
      const { profiles } = await import("@/lib/operation-events.server");
      const { inferFor } = await import("@/lib/ai-connect.server");
      const settings = (await profiles(E, ["chat"])).chat;
      const system = schema ? `Return only valid JSON matching ${JSON.stringify(schema)}` : "";
      const { text } = await inferFor(E, settings, system, String(prompt || ""));
      return schema ? JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")) : text;
    },
  };
}

/* ---------- the client ---------- */

export function createClientFromRequest(request) {
  const token = bearerOf(request);
  let me;
  const currentUser = () =>
    (me ||= (async () => {
      if (!token) throw httpError(401, "Unauthorized");
      const db = await cloudAdmin();
      const { data, error } = await db.rpc("app_session_user", { _hash: await tokenHash(token) });
      if (error) throw failed(error, "session");
      if (!data) throw httpError(401, "Unauthorized");
      return toUser(data);
    })());
  const actor = () => currentUser().catch((error) => { if (error.status === 401) return null; throw error; });

  const visitor = {
    service: false,
    actor,
    read: async (entity) => {
      const rule = READ_RULES[entity];
      if (rule === "public") return "all";
      const user = await actor();
      if (!user) return false;
      if (user.role === "admin") return "all";
      return rule === "own" ? { own: user.id } : false;
    },
    write: async () => (await actor())?.role === "admin",
  };
  const service = { service: true, actor, read: async () => "all", write: async () => true };

  const auth = {
    me: currentUser,
    // Only the signed-in account's own password.
    changePassword: async ({ userId, newPassword }) => {
      const user = await currentUser();
      if (userId && String(userId) !== user.id) throw httpError(403, "Forbidden");
      const db = await cloudAdmin();
      const { error } = await db.auth.admin.updateUserById(user.id, { password: String(newPassword || "") });
      if (error) throw httpError(400, error.message);
      return { ok: true };
    },
  };

  return {
    auth,
    entities: stores(visitor),
    integrations: { Core: core(stores(service)) },
    asServiceRole: {
      auth,
      entities: stores(service),
      integrations: { Core: core(stores(service)) },
      aiGateway: { connection() { throw httpError(501, "The AI service is not connected yet."); } },
    },
  };
}

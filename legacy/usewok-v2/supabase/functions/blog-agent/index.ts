// Private API for the owner's AI agents: create / update / publish blog articles.
// Auth: a durable, scoped and revocable agent key in Authorization: Bearer.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { z } from "https://esm.sh/zod@3.23.8";
import { notifySearchConsole } from "../_shared/search-console.ts";
import { scheduleSeoMaintenance, uniqueSlug } from "../_shared/blog-slug.ts";
import { tableReport } from "../_shared/article-document.ts";
import { publicArticleIssues } from "../_shared/article-links.js";
import { canEditLive, canPublishDirectly, hasBlogScope } from "../_shared/blog-access.js";
import { fetchPublic } from "../_shared/public-fetch.ts";
// Image links are downloaded only from public websites (pinned DNS, re-validated redirects, 10 MB cap).
const downloadImage = (url: string) => fetchPublic(url, { timeoutMs: 15000, maxBytes: 10_000_001, accept: "image/*" });
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const cors = {
  ...corsHeaders,
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": `${corsHeaders["Access-Control-Allow-Headers"]}, x-api-key`,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Every article response carries import_url: an always-current, JavaScript-free
// copy (read.usewok.com) for Medium and other importers, valid the second the
// article is published, without waiting for a site publish.
const READER = "https://read.usewok.com/";
function withImportUrl(body: unknown) {
  if (!body || typeof body !== "object") return body;
  // deno-lint-ignore no-explicit-any
  const b = body as any;
  const fromUrl = typeof b.url === "string" && /^https:\/\/([a-z0-9-]+\.)?usewok\.com\//i.test(b.url)
    ? b.url.split("?")[0].split("/").filter(Boolean).pop() : null;
  const slug = b.post?.slug || fromUrl;
  // Medium caches every URL it has fetched and replays that stale copy on later
  // imports, so each import_url carries a fresh version token.
  if (!slug || !/^[a-z0-9][a-z0-9-]*$/i.test(slug)) return b;
  const out = { ...b, import_url: `${READER}${slug}?v=${Date.now().toString(36)}` };
  // Merged-cell tables are converted best-effort; flag them so the import gets a manual look.
  const complex = typeof b.post?.content === "string" ? tableReport(b.post.content).complex : 0;
  if (complex) out.import_warnings = [`${complex} table(s) use merged cells (rowspan/colspan); check them after import.`];
  return out;
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(withImportUrl(body)), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function safeEqual(a: string, b: string) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
async function sha256(value: string) {
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}

const ACTION_SCOPE: Record<string, string> = {
  list: "blog:read", get: "blog:read", create: "blog:write", update: "blog:write",
  publish: "blog:publish", unpublish: "blog:publish", image: "blog:media",
};

const Fields = z.object({
  title: z.string().min(1).max(300),
  slug: z.string().regex(/^[a-z0-9-]{1,100}$/),
  content: z.string().max(400000),
  intro: z.string().max(5000).nullable(),
  excerpt: z.string().max(1000).nullable(),
  category: z.string().max(100).nullable(),
  tags: z.array(z.string().max(60)).max(30),
  author: z.string().max(120).nullable(),
  cover_image_url: z.string().url().max(2000).nullable(),
  cover_image_alt: z.string().max(300).nullable(),
  meta_title: z.string().max(300).nullable(),
  meta_description: z.string().max(500).nullable(),
  canonical_url: z.string().url().max(2000).nullable(),
  featured: z.boolean(),
  // Publication (subdomain) the article belongs to; null = main usewok.com blog.
  publication_id: z.string().uuid().nullable(),
  link_mode: z.enum(["dofollow", "sponsored"]),
  sponsored_domains: z.array(z.string().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i)).max(50),
  production_instructions: z.string().max(50000),
}).partial();

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("get"), slug: z.string() }),
  z.object({ action: z.literal("create"), post: Fields.extend({ title: z.string().min(1).max(300) }) }),
  z.object({ action: z.literal("update"), slug: z.string(), post: Fields }),
  z.object({ action: z.literal("publish"), slug: z.string(), published_at: z.string().datetime().optional() }),
  z.object({ action: z.literal("unpublish"), slug: z.string() }),
  z.object({
    action: z.literal("image"),
    url: z.string().url().max(2000).optional(),
    base64: z.string().max(14_000_000).optional(),
    slug: z.string().optional(),
    as: z.enum(["cover", "body", "none"]).default("none"),
    alt: z.string().max(300).default(""),
    caption: z.string().max(300).default(""),
  }),
]);

const TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif", "image/svg+xml": "svg" };

const slugify = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);

/** One article per title per destination: a re-sent title updates the existing article
 *  instead of publishing a duplicate copy (duplicates are what search engines refuse to index). */
// deno-lint-ignore no-explicit-any
async function findSameTitle(db: any, title: string, publicationId: string | null) {
  const pattern = title.trim().replace(/[\\%_]/g, (m) => `\\${m}`);
  let q = db.from("blog_posts")
    .select("id,slug,title,status,published_at,featured,updated_at,publication_id,canonical_url,content_hash,image_hash,cover_image_url")
    .ilike("title", pattern).in("status", ["published", "draft"]);
  q = publicationId ? q.eq("publication_id", publicationId) : q.is("publication_id", null);
  const { data } = await q.order("status", { ascending: false }).order("updated_at", { ascending: false }).limit(1);
  return data?.[0] ?? null;
}

const DOCS = `CLIENT ARTICLES (required for any client publication) — POST with "client_id" (publication id).
Preflight: {"mode":"preflight","client_id":"<uuid>","title":"T","idempotency_key":"<same key as publish, so url matches>","expected_domain":"nanofile.usewok.com"}
  -> {ok, client_id, client_name, domain, url, canonical, errors[]}. Nothing is written.
Draft:   {"mode":"publish","client_id":"<uuid>","source_page_id":"<notion id>","idempotency_key":"<unique>","title":"T","text":"markdown","image":"https://...","expected_domain":"nanofile.usewok.com"}
  -> {ok, article_id, client_id, domain, url, canonical, content_hash, image_hash, verified:false}. Same key + same body returns the same article (duplicate:true); same key + different body = 409.
Update:    {"mode":"update","client_id":"<uuid>","article_id":"<uuid>","text":"new markdown"} -> 403 if the article belongs to another client.
Live edits: any key with blog:write (no admin or publish permission needed) edits already-published articles in place (any field, image, slug) and they stay online at the same URL; a renamed live slug gets a permanent redirect. Send publish:false to take an edit offline as a draft; {"action":"unpublish","slug":"..."} removes it.
Move:      {"action":"update","slug":"<slug>","post":{"publication_id":"<publication uuid>"}} moves an article to that subdomain; "publication_id":null moves it back to usewok.com/blog.
Links: link_mode="sponsored" for compensated client promotion, "dofollow" for genuine editorial. Omit for server default. Optional sponsored_domains:["client.com"] qualifies only these hosts and subdomains; empty qualifies all outbound links. UseWok/internal navigation stays ordinary. Client mode accepts these fields at the top level, general mode inside post. Normal href links remain clickable; rel=sponsored is not noindex. This applies to public article pages, not read/import copies.
Rejected (no fallback): unknown_client, client_inactive, domain_not_validated, destination_mismatch. featured is always false. verified:false means: check the public URL yourself.

UseWok main blog — save a draft, then explicitly publish.

POST this same URL
Header: Authorization: Bearer YOUR_KEY
Header: Content-Type: application/json
Body: {"title": "My article", "text": "Markdown text...", "image": "https://link-to-image.jpg"}

- "image" is optional: an image link, a base64 data URL, or send multipart/form-data with fields title, text and an image file.
- Creation saves a draft only; publish:true never publishes on create/update for ordinary keys. Publishing Control may send publish:true on a quick post to publish in one call, or with admin:blog:publish may explicitly publish a saved draft using {"action":"publish","slug":"saved-slug"}. The server checks the exact current revision, content safety and destination and records the authenticated publisher separately from human review. Ordinary blog:publish keys still require revision-matched human editorial review. Keep production_instructions separate from public title, intro, excerpt and content.
- Response: {"ok": true, "url": "https://usewok.com/blog/..."}
`;

// Only truly unpublishable states block; other checks are advisory (pedagogical).
// No review or quality gate: only markup that would run code on visitors is refused.
const HARD = new Set(["unsafe_article_markup"]);
const blockingIssues = (i: string[]) => i.filter((x) => HARD.has(x));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method === "GET") return new Response(DOCS, { headers: { ...cors, "Content-Type": "text/plain; charset=utf-8" } });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!given) given = (req.headers.get("x-api-key") ?? "").trim();
  if (given.length < 32) return json({ error: "Unauthorized. Send header: Authorization: Bearer YOUR_KEY" }, 401);

  const serverUrl = Deno.env.get("SUPABASE_URL"), serverKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serverUrl || !serverKey) return json({ error: "Blog service unavailable" }, 503);
  const db = createClient(serverUrl, serverKey, {
    auth: { persistSession: false },
  });
  const keyPrefix = given.slice(0, 20);
  const { data: agentKey } = await db.from("agent_api_keys").select("id,name,key_hash,scopes,expires_at,revoked_at").eq("key_prefix", keyPrefix).maybeSingle();
  const storedAllowed = Boolean(agentKey && !agentKey.revoked_at && (!agentKey.expires_at || new Date(agentKey.expires_at).getTime() > Date.now()) && await safeEqual(await sha256(given), agentKey.key_hash));
  if (!storedAllowed) return json({ error: "Unauthorized" }, 401);
  if (!agentKey) return json({ error: "Unauthorized" }, 401);

  // Simple mode: one call = text + optional image + publish.
  // JSON {title, text, image?: url|dataURL|base64, publish?: true} or multipart form (title, text, image file).
  const ctype = req.headers.get("content-type") ?? "";
  let raw: unknown;
  let file: File | null = null;
  if (ctype.includes("multipart/form-data")) {
    const fd = await req.formData();
    const f = fd.get("image");
    if (f instanceof File && f.size) file = f;
    raw = { title: fd.get("title"), text: fd.get("text") ?? fd.get("content"), intro: fd.get("intro") ?? undefined, image: typeof f === "string" ? f : undefined, publish: false, featured: fd.get("featured") === "true", link_mode: fd.get("link_mode") ?? undefined };
  } else {
    try { raw = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  }
  // Client articles: explicit client_id, server-resolved domain, strict idempotency, no fallback.
  if (raw && typeof raw === "object" && "client_id" in raw) {
    const C = z.object({
      mode: z.enum(["preflight", "publish", "update"]),
      client_id: z.string().uuid(),
      source_page_id: z.string().min(1).max(200).optional(),
      idempotency_key: z.string().min(8).max(200).optional(),
      article_id: z.string().uuid().optional(),
      expected_domain: z.string().max(253).optional(),
      expected_url: z.string().url().max(2000).optional(),
      title: z.string().min(1).max(300).optional(),
      text: z.string().max(400000).optional(),
      intro: z.string().max(5000).nullable().optional(),
      slug: z.string().regex(/^[a-z0-9-]{1,100}$/).optional(),
      image: z.string().url().max(2000).optional(),
      image_alt: z.string().max(300).optional(),
      canonical_url: z.string().url().max(2000).optional(),
      publish: z.boolean().default(false),
      link_mode: z.enum(["dofollow", "sponsored"]).optional(),
      sponsored_domains: z.array(z.string().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i)).max(50).optional(),
      production_instructions: z.string().max(50000).optional(),
    });
    const c = C.safeParse(raw);
    if (!c.success) return json({ ok: false, errors: c.error.flatten() }, 400);
    const d = c.data;
    if (d.publish && !canPublishDirectly(agentKey)) return json({ ok:false, code:"EDITOR_REVIEW_REQUIRED", retryable:false, errors:["This credential saves drafts only. Publishing Control can publish directly with its administrative blog publication permission."] },422);
    const need = d.mode === "preflight" ? ["blog:read"] : ["blog:write", ...(d.publish ? ["blog:publish"] : [])];
    if (!need.every((x) => hasBlogScope(agentKey, x))) return json({ ok: false, errors: ["This key is not allowed to perform that action."] }, 403);
    await db.from("agent_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", agentKey!.id);
    const log = (result: string, extra: Record<string, unknown> = {}) => db.from("audit_logs").insert({ actor_type: "ai_agent", action: `agent.blog.client_${d.mode}`, entity_type: "blog_post", entity_id: (extra.article_id as string) ?? null, after_data: { agent_key_id: agentKey!.id, agent_name: agentKey!.name, client_id: d.client_id, source_page_id: d.source_page_id ?? null, result, ...extra } as never });

    const errors: string[] = [];
    const { data: pub } = await db.from("publications").select("id,name,subdomain,active,domain_verified").eq("id", d.client_id).maybeSingle();
    if (!pub) errors.push("unknown_client");
    else if (!pub.active) errors.push("client_inactive");
    else if (!pub.domain_verified) errors.push("domain_not_validated");
    const domain = pub ? `${pub.subdomain}.usewok.com` : null;
    if (domain && d.expected_domain && d.expected_domain.toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "") !== domain) errors.push("destination_mismatch: expected_domain");
    if (domain && d.expected_url && new URL(d.expected_url).hostname !== domain) errors.push("destination_mismatch: expected_url");

    let existing: any = null;
    if (d.mode === "update") {
      if (!d.article_id) errors.push("article_id_required");
      else {
        const { data: a } = await db.from("blog_posts").select("id,slug,title,status,content,publication_id,canonical_url,content_hash,image_hash,cover_image_url,link_mode,sponsored_domains").eq("id", d.article_id).maybeSingle();
        if (!a) errors.push("article_not_found");
        else if (a.publication_id !== d.client_id) errors.push("article_belongs_to_another_client");
        else existing = a;
      }
    } else if (d.mode === "publish" && (!d.source_page_id || !d.idempotency_key)) errors.push("source_page_id_and_idempotency_key_required");
    if (d.mode !== "update" && !d.title) errors.push("title_required");
    // Same title already on this client's publication → update that article in place.
    let sameTitle = false;
    if (d.mode === "publish" && d.title && !errors.length) {
      const hit = await findSameTitle(db, d.title, d.client_id);
      if (hit) { existing = hit; sameTitle = true; }
    }

    const slug = existing?.slug ?? (d.title || d.slug ? await uniqueSlug(db, d.title ?? "", d.slug) : null);
    const url = domain && slug ? `https://${domain}/${slug}` : null;
    const canonical = d.canonical_url ?? existing?.canonical_url ?? url;
    const base = { client_id: d.client_id, client_name: pub?.name ?? null, domain, url, canonical, link_mode: "sponsored" };
    if (errors.length) { await log("rejected", { errors, domain }); return json({ ok: false, ...base, errors }, errors.includes("article_belongs_to_another_client") ? 403 : errors.includes("unknown_client") || errors.includes("article_not_found") ? 404 : 422); }
    if (d.mode === "preflight") { await log("preflight_ok", { domain, url }); return json({ ok: true, ...base, errors: [] }); }
    if (d.publish) {
      const issues = blockingIssues(publicArticleIssues({ slug, title: d.title ?? existing?.title, content: d.text ?? existing?.content }));
      if (issues.length) return json({ ok: false, ...base, code: "ARTICLE_NOT_READY", issues, retryable: false }, 422);
    }

    const requestHash = await sha256(JSON.stringify([d.client_id, d.title, d.text ?? "", d.image ?? "", d.canonical_url ?? "", d.slug ?? "", d.publish, ...(d.intro !== undefined ? [d.intro] : []), ...(d.link_mode !== undefined ? [d.link_mode] : []), ...(d.sponsored_domains !== undefined ? [d.sponsored_domains] : [])]));
    if (d.mode === "publish") {
      const { data: prior } = await db.from("blog_posts").select("id,slug,publication_id,request_hash,canonical_url,content_hash,image_hash").eq("idempotency_key", d.idempotency_key!).maybeSingle();
      if (prior) {
        if (prior.request_hash !== requestHash || prior.publication_id !== d.client_id) { await log("idempotency_conflict", { article_id: prior.id }); return json({ ok: false, ...base, errors: ["idempotency_key_reused_with_different_content"] }, 409); }
        return json({ ok: true, duplicate: true, article_id: prior.id, ...base, url: `https://${domain}/${prior.slug}`, canonical: prior.canonical_url ?? `https://${domain}/${prior.slug}`, content_hash: prior.content_hash, image_hash: prior.image_hash, verified: false });
      }
    }
    let cover: string | null | undefined, imageHash: string | null | undefined;
    if (d.image) {
      const r = await downloadImage(d.image);
      if (!r.ok) return json({ ok: false, ...base, errors: [`image_download_failed_${r.status}`] }, 400);
      const type = (r.headers.get("content-type") ?? "").split(";")[0];
      const ext = TYPES[type];
      if (!ext) return json({ ok: false, ...base, errors: [`unsupported_image_type ${type}`] }, 400);
      const bytes = r.bytes;
      if (bytes.length > 10_000_000) return json({ ok: false, ...base, errors: ["image_max_10mb"] }, 400);
      imageHash = toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
      const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
      const up = await db.storage.from("blog-media").upload(path, bytes, { contentType: type, cacheControl: "31536000" });
      if (up.error) return json({ ok: false, errors: [up.error.message] }, 500);
      const { data: signed, error: se } = await db.storage.from("blog-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (se) return json({ ok: false, errors: [se.message] }, 500);
      cover = signed.signedUrl;
    }
    const contentHash = d.text !== undefined ? await sha256(d.text) : existing?.content_hash ?? null;
    const keepLive = existing?.status === "published" && canEditLive(agentKey, (raw as any).publish);
    const stamp = new Date().toISOString();
    let saved: any, error: any;
    if (d.mode === "publish" && !sameTitle) {
      ({ data: saved, error } = await db.from("blog_posts").insert({
        title: d.title!, slug, content: d.text ?? "", intro: d.intro ?? null, publication_id: d.client_id, featured: false,
        cover_image_url: cover ?? null, cover_image_alt: cover ? (d.image_alt ?? d.title) : null, canonical_url: d.canonical_url ?? null,
        status: "draft", published_at: null,
        link_mode: "sponsored",
        ...(d.sponsored_domains !== undefined ? { sponsored_domains: d.sponsored_domains } : {}),
        idempotency_key: d.idempotency_key, source_page_id: d.source_page_id, request_hash: requestHash, content_hash: contentHash, image_hash: imageHash ?? null,
      }).select("id,slug").single());
      if (error?.code === "23505") {
        const { data: again } = await db.from("blog_posts").select("id,slug,request_hash,publication_id,content_hash,image_hash,canonical_url").eq("idempotency_key", d.idempotency_key!).maybeSingle();
        if (again && again.request_hash === requestHash && again.publication_id === d.client_id) return json({ ok: true, duplicate: true, article_id: again.id, ...base, url: `https://${domain}/${again.slug}`, canonical: again.canonical_url ?? `https://${domain}/${again.slug}`, content_hash: again.content_hash, image_hash: again.image_hash, verified: false });
        return json({ ok: false, ...base, errors: ["idempotency_key_or_slug_conflict"] }, 409);
      }
    } else {
      // Publish-capable keys edit live articles in place (same URL, stays online); others save a draft.
      const patch: Record<string, unknown> = { featured: false, link_mode: "sponsored", ...(keepLive ? {} : { status: "draft" }) };
      if (d.title) patch.title = d.title;
      if (d.text !== undefined) { patch.content = d.text; patch.content_hash = contentHash; }
      if (d.intro !== undefined) patch.intro = d.intro;
      if (d.sponsored_domains !== undefined) patch.sponsored_domains = d.sponsored_domains;
      if (cover) { patch.cover_image_url = cover; patch.cover_image_alt = d.image_alt ?? d.title ?? null; patch.image_hash = imageHash; }
      if (d.canonical_url) patch.canonical_url = d.canonical_url;
      if (d.source_page_id) patch.source_page_id = d.source_page_id;
      ({ data: saved, error } = await db.from("blog_posts").update(patch).eq("id", existing.id).eq("publication_id", d.client_id).select("id,slug").single());
    }
    if (error) { await log("error", { error: error.message }); return json({ ok: false, ...base, errors: [error.message] }, 400); }
    if (d.production_instructions !== undefined) {
      const { error: internalError } = await db.from("blog_editorial_reviews").upsert({post_id:saved.id,production_instructions:d.production_instructions});
      if (internalError) return json({ok:false,code:"INTERNAL_FIELDS_NOT_SAVED",retryable:true,errors:[internalError.message]},500);
    }
    if (d.publish) {
      const { data: current, error: readError } = await db.from("blog_posts").select("updated_at").eq("id", saved.id).single();
      if (readError || !current) return json({ ok:false, saved_as_draft:true, error:"Saved article could not be read", retryable:true },503);
      const { data: result, error: publishError } = await db.rpc("publish_agent_blog_article", { _agent_key_id:agentKey.id, _slug:saved.slug, _expected_updated_at:current.updated_at, _published_at:null });
      if (publishError || !result?.post) return json({ ok:false, saved_as_draft:true, error:publishError?.message ?? "Publication could not be confirmed", retryable:false },422);
      await notifySearchConsole(); scheduleSeoMaintenance("publish");
    } else if (keepLive) { await notifySearchConsole(); scheduleSeoMaintenance("publish"); }
    const out = { ok: true, article_id: saved.id, status: d.publish || keepLive ? "published" : "draft", live_edit: keepLive, ...base, ...(sameTitle ? { duplicate: true, updated_existing: true } : {}), content_hash: contentHash, image_hash: imageHash ?? existing?.image_hash ?? null, verified: false };
    await log("saved", { article_id: saved.id, domain, url, content_hash: contentHash, image_hash: out.image_hash, same_title: sameTitle });
    return json(out, d.mode === "publish" && !sameTitle ? 201 : 200);
  }
  if (raw && typeof raw === "object" && !("action" in raw)) {
    const S = z.object({ title: z.string().min(1).max(300), text: z.string().max(400000).default(""), intro: z.string().max(5000).nullable().optional(), image: z.string().max(14_000_000).optional(), image_alt: z.string().max(300).optional(), publish: z.boolean().default(false), featured: z.boolean().default(false), link_mode: z.enum(["dofollow", "sponsored"]).optional(), sponsored_domains: z.array(z.string().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i)).max(50).optional() });
    const s = S.safeParse(raw);
    // Never publish on write: agents save drafts; publication only happens through the explicit "publish" action.
    // Publishing Control (admin:blog:publish) may publish in the same call through the atomic, revision-checked RPC.
    // Owner choice: Publishing Control publishes live by default; it saves a draft only when it sends publish:false.
    const directPublish = Boolean(s.success && canPublishDirectly(agentKey, (raw as any).publish));
    if (s.success) s.data.publish = false;
    const finish = async (post: { id: string; slug: string }, body: Record<string, unknown>, status: number) => {
      if (!directPublish) return json(body, status);
      const { data: cur } = await db.from("blog_posts").select("updated_at").eq("id", post.id).single();
      const { data: result, error: pe } = await db.rpc("publish_agent_blog_article", { _agent_key_id: agentKey!.id, _slug: post.slug, _expected_updated_at: cur?.updated_at, _published_at: null });
      if (pe || !result?.post) return json({ ...body, ok: false, saved_as_draft: true, code: "ARTICLE_NOT_READY", error: pe?.message ?? "Publication could not be confirmed", retryable: false }, 422);
      await notifySearchConsole(); scheduleSeoMaintenance("publish");
      return json({ ...body, ok: true, published: true, post: result.post }, status);
    };
    if (!s.success) return json({ error: "Send at least a title. Fields: title, text, image (optional), publish is ignored: articles are saved as drafts; use the publish action to publish." }, 400);
    const need = ["blog:write", ...(file || s.data.image ? ["blog:media"] : [])];
    if (!need.every((x) => hasBlogScope(agentKey, x))) return json({ error: "This key is not allowed to perform that action." }, 403);
    await db.from("agent_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", agentKey!.id);
    let cover: string | null = null;
    if (file || s.data.image) {
      let bytes: Uint8Array, type: string;
      if (file) { type = file.type; bytes = new Uint8Array(await file.arrayBuffer()); }
      else if (/^https?:\/\//.test(s.data.image!)) {
        const r = await downloadImage(s.data.image!);
        if (!r.ok) return json({ error: `Image download failed (${r.status})` }, 400);
        type = (r.headers.get("content-type") ?? "").split(";")[0];
        bytes = r.bytes;
      } else {
        const m = s.data.image!.match(/^data:([^;]+);base64,(.*)$/s);
        type = m?.[1] ?? "image/png";
        bytes = Uint8Array.from(atob((m?.[2] ?? s.data.image!).replace(/\s/g, "")), (c) => c.charCodeAt(0));
      }
      const ext = TYPES[type];
      if (!ext) return json({ error: `Unsupported image type ${type}` }, 400);
      if (bytes.length > 10_000_000) return json({ error: "Image max 10 MB" }, 400);
      const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
      const up = await db.storage.from("blog-media").upload(path, bytes, { contentType: type, cacheControl: "31536000" });
      if (up.error) return json({ error: up.error.message }, 500);
      const { data: signed, error: se } = await db.storage.from("blog-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (se) return json({ error: se.message }, 500);
      cover = signed.signedUrl;
      await db.from("blog_media").insert({ storage_path: path, url: cover, alt: s.data.image_alt ?? s.data.title });
    }
    const stamp = new Date().toISOString();
    // Re-sent title → update the existing article (same URL) instead of publishing a duplicate.
    const same = await findSameTitle(db, s.data.title, null);
    if (same) {
      const patch: Record<string, unknown> = { content: s.data.text, featured: s.data.featured, ...(directPublish || (same.status === "published" && canEditLive(agentKey, (raw as any).publish)) ? {} : { status: "draft" }) };
      if (s.data.intro !== undefined) patch.intro = s.data.intro;
      if (s.data.link_mode !== undefined) patch.link_mode = s.data.link_mode;
      if (s.data.sponsored_domains !== undefined) patch.sponsored_domains = s.data.sponsored_domains;
      if (cover) { patch.cover_image_url = cover; patch.cover_image_alt = s.data.image_alt ?? s.data.title; }
      if (s.data.publish) { patch.status = "published"; patch.published_at = same.published_at ?? stamp; }
      const { data, error } = await db.from("blog_posts").update(patch).eq("id", same.id).select("id,slug,title,status,published_at").single();
      if (error) return json({ error: error.message }, 400);
      if (s.data.publish) { await notifySearchConsole(); scheduleSeoMaintenance("publish"); }
      await db.from("audit_logs").insert({ actor_type: "system", action: "agent.blog.quick_post_same_title", entity_type: "blog_post", entity_id: data.id, after_data: { agent_key_id: agentKey!.id, agent_name: agentKey!.name, data } as never });
      return finish(data, { ok: true, duplicate: true, updated_existing: true, post: data, url: `https://usewok.com/blog/${data.slug}`, image_url: cover ?? same.cover_image_url }, 200);
    }
    const row = {
      title: s.data.title, slug: await uniqueSlug(db, s.data.title), content: s.data.text, intro: s.data.intro ?? null,
      cover_image_url: cover, cover_image_alt: cover ? (s.data.image_alt ?? s.data.title) : null, featured: s.data.featured,
      status: s.data.publish ? "published" : "draft", published_at: s.data.publish ? stamp : null,
      ...(s.data.link_mode !== undefined ? { link_mode: s.data.link_mode } : {}),
      ...(s.data.sponsored_domains !== undefined ? { sponsored_domains: s.data.sponsored_domains } : {}),
    };
    const { data, error } = await db.from("blog_posts").insert(row).select("id,slug,title,status,published_at").single();
    if (error) return json({ error: error.message }, 400);
    if (s.data.publish) { await notifySearchConsole(); scheduleSeoMaintenance("publish"); }
    await db.from("audit_logs").insert({ actor_type: "system", action: "agent.blog.quick_post", entity_type: "blog_post", entity_id: data.id, after_data: { agent_key_id: agentKey!.id, agent_name: agentKey!.name, data } as never });
    return finish(data, { ok: true, post: data, url: `https://usewok.com/blog/${data.slug}`, image_url: cover }, 201);
  }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
  const b = parsed.data;

  if (!hasBlogScope(agentKey, ACTION_SCOPE[b.action])) return json({ error: "This key is not allowed to perform that action." }, 403);
  if (agentKey) await db.from("agent_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", agentKey.id);
  const cols = "id,slug,title,status,published_at,featured,updated_at,publication_id,link_mode,sponsored_domains";
  // Moving an article between publications: target must exist and be active; client articles are never featured.
  const pubCheck = async (post: { publication_id?: string | null; featured?: boolean; canonical_url?: string | null }) => {
    if (!post.publication_id) return null;
    const { data: pub } = await db.from("publications").select("id,active").eq("id", post.publication_id).maybeSingle();
    if (!pub) return "Unknown publication_id";
    if (!pub.active) return "Publication is inactive";
    post.featured = false;
    return null;
  };
  const now = new Date().toISOString();

  const audit = (action: string, entity_id: string | null, after: unknown) =>
    db.from("audit_logs").insert({ actor_type: "ai_agent", action, entity_type: "blog_post", entity_id, after_data: { agent_key_id: agentKey?.id ?? null, agent_name: agentKey?.name ?? "unknown", data: after } as never });

  if (b.action === "list") {
    const { data, error } = await db.from("blog_posts").select(cols).order("updated_at", { ascending: false }).limit(200);
    return error ? json({ error: error.message }, 500) : json({ posts: data });
  }
  if (b.action === "get") {
    const { data, error } = await db.from("blog_posts").select("*").eq("slug", b.slug).maybeSingle();
    if (error) return json({ error: error.message }, 500);
    return data ? json({ post: data }) : json({ error: "Not found" }, 404);
  }
  if (b.action === "create") {
    const p = b.post;
    const bad = await pubCheck(p);
    if (bad) return json({ error: bad }, 400);
    const { production_instructions, ...publicFields } = p;
    // Same title already exists at that destination → return it instead of creating a duplicate copy.
    const same = await findSameTitle(db, p.title, p.publication_id ?? null);
    if (same) return json({ post: { id: same.id, slug: same.slug, title: same.title, status: same.status, published_at: same.published_at, featured: same.featured, updated_at: same.updated_at, publication_id: same.publication_id }, duplicate: true, hint: "An article with this title already exists; use action \"update\" with this slug." }, 200);
    const row = { ...publicFields, slug: p.slug || await uniqueSlug(db, p.title), content: p.content ?? "", status: "draft" };
    const { data, error } = await db.from("blog_posts").insert(row).select(cols).single();
    if (error) return json({ error: error.message }, 400);
    if (production_instructions !== undefined) {
      const { error: reviewError } = await db.from("blog_editorial_reviews").upsert({ post_id: data.id, production_instructions });
      if (reviewError) return json({ error: reviewError.message, code:"INTERNAL_FIELDS_NOT_SAVED", retryable:true },500);
    }
    await audit("agent.blog.create", data.id, data);
    return json({ post: data }, 201);
  }
  if (b.action === "image") {
    let bytes: Uint8Array, type: string;
    if (b.base64) {
      const m = b.base64.match(/^data:([^;]+);base64,(.*)$/s);
      type = m?.[1] ?? "image/png";
      bytes = Uint8Array.from(atob((m?.[2] ?? b.base64).replace(/\s/g, "")), (c) => c.charCodeAt(0));
    } else if (b.url) {
      const r = await downloadImage(b.url);
      if (!r.ok) return json({ error: `Download failed (${r.status})` }, 400);
      type = (r.headers.get("content-type") ?? "").split(";")[0];
      bytes = r.bytes;
    } else return json({ error: "Provide url or base64" }, 400);
    const ext = TYPES[type];
    if (!ext) return json({ error: `Unsupported type ${type}` }, 400);
    if (bytes.length > 10_000_000) return json({ error: "Max 10 MB" }, 400);

    const post = b.slug ? (await db.from("blog_posts").select("id,content").eq("slug", b.slug).maybeSingle()).data : null;
    if (b.slug && !post) return json({ error: "Not found" }, 404);
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
    const up = await db.storage.from("blog-media").upload(path, bytes, { contentType: type, cacheControl: "31536000" });
    if (up.error) return json({ error: up.error.message }, 500);
    const { data: s, error: se } = await db.storage.from("blog-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (se) return json({ error: se.message }, 500);
    const url = s.signedUrl;
    await db.from("blog_media").insert({ post_id: post?.id ?? null, storage_path: path, url, alt: b.alt || null, caption: b.caption || null });

    const markdown = `![${b.alt}](${url}${b.caption ? ` "${b.caption.replace(/"/g, "'")}"` : ""})`;
    if (post && b.as !== "none") {
      const patch = b.as === "cover"
        ? { cover_image_url: url, cover_image_alt: b.alt || null, updated_at: now }
        : { content: `${(post.content ?? "").trimEnd()}\n\n${markdown}\n`, updated_at: now };
      const { error: imageError } = await db.from("blog_posts").update({ ...patch, ...(canEditLive(agentKey) ? {} : { status: "draft" }) }).eq("id", post.id);
      if (imageError) return json({ error:imageError.message, code:"ARTICLE_IMAGE_NOT_SAVED", retryable:false },422);
      await audit(`agent.blog.image.${b.as}`, post.id, { url });
    }
    return json({ url, markdown }, 201);
  }
  if (b.action === "update" && b.post.publication_id !== undefined) {
    const bad = await pubCheck(b.post);
    if (bad) return json({ error: bad }, 400);
    // The old canonical points at the previous host; let the new host derive it unless one is given.
    if (b.post.canonical_url === undefined) b.post.canonical_url = null;
  }
  const instructions = b.action === "update" ? b.post.production_instructions : undefined;
  const publicPatch = b.action === "update" ? Object.fromEntries(Object.entries(b.post).filter(([key]) => key !== "production_instructions")) : {};
  const patch =
    b.action === "update" ? { ...publicPatch, ...(canEditLive(agentKey) ? {} : { status: "draft" }), updated_at: now }
    : b.action === "publish" ? { status: "published", published_at: b.published_at ?? now, updated_at: now }
    : { status: "draft", updated_at: now };
  if (b.action === "publish") {
    const { data: current, error: currentError } = await db.from("blog_posts").select("slug,title,content,intro,excerpt,updated_at,publication_id").eq("slug", b.slug).maybeSingle();
    if (currentError) return json({ error: "Article could not be read", retryable: true }, 503);
    if (!current) return json({ error: "Not found" }, 404);
    const issues = blockingIssues(publicArticleIssues(current));
    if (issues.length) return json({ error: "Article not ready for publication", code: "ARTICLE_NOT_READY", issues, retryable: false }, 422);
    if (canPublishDirectly(agentKey)) {
      const { data: result, error: publishError } = await db.rpc("publish_agent_blog_article", {
        _agent_key_id: agentKey.id, _slug: b.slug, _expected_updated_at: current.updated_at,
        _published_at: b.published_at ?? null,
      });
      if (publishError) return json({ error: publishError.message, code: publishError.code === "40001" ? "ARTICLE_CHANGED" : "ARTICLE_NOT_READY", retryable: false }, publishError.code === "42501" ? 403 : publishError.code === "40001" ? 409 : 422);
      if (!result?.post) return json({ error: "Publication could not be confirmed", retryable: true }, 503);
      const post = result.post;
      let url = `https://usewok.com/blog/${post.slug}`;
      if (post.publication_id) {
        const { data: pub } = await db.from("publications").select("subdomain").eq("id", post.publication_id).maybeSingle();
        if (pub) url = `https://${pub.subdomain}.usewok.com/${post.slug}`;
      }
      if (!result.duplicate) { await notifySearchConsole(); scheduleSeoMaintenance("publish"); }
      return json({ ok: true, ...result, url, verified: false });
    }
  }
  // Renaming a live article keeps its old address working through a permanent redirect.
  const before = b.action === "update" && b.post.slug && b.post.slug !== b.slug
    ? (await db.from("blog_posts").select("slug,status,publication_id").eq("slug", b.slug).maybeSingle()).data : null;
  const { data, error } = await db.from("blog_posts").update(patch).eq("slug", b.slug).select(cols).maybeSingle();
  if (data && before?.status === "published" && data.slug !== before.slug) {
    const sub = before.publication_id ? (await db.from("publications").select("subdomain").eq("id", before.publication_id).maybeSingle()).data?.subdomain : null;
    const newSub = data.publication_id ? (await db.from("publications").select("subdomain").eq("id", data.publication_id).maybeSingle()).data?.subdomain : null;
    await db.from("blog_redirects").upsert({ from_host: sub ? `${sub}.usewok.com` : "usewok.com", from_path: sub ? `/${before.slug}` : `/blog/${before.slug}`, to_url: newSub ? `https://${newSub}.usewok.com/${data.slug}` : `https://usewok.com/blog/${data.slug}`, reason: "agent_rename" }, { onConflict: "from_host,from_path" });
  }
  if (error) return json({ error: error.code === "23505" ? "This slug is already used by another article" : error.message, code: error.code === "23505" ? "DUPLICATE_SLUG" : "ARTICLE_NOT_READY", retryable:false }, error.code === "23505" ? 409 : 422);
  if (!data) return json({ error: "Not found" }, 404);
  if (instructions !== undefined) {
    const { error: reviewError } = await db.from("blog_editorial_reviews").upsert({ post_id:data.id, production_instructions:instructions });
    if (reviewError) return json({ error:reviewError.message, code:"INTERNAL_FIELDS_NOT_SAVED", retryable:true },500);
  }
  if (b.action === "publish" || (b.action === "update" && data.status === "published")) { await notifySearchConsole(); scheduleSeoMaintenance("publish"); }
  await audit(`agent.blog.${b.action}`, data.id, data);
  return json({ post: data });
});

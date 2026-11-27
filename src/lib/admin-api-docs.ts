// Quickstart and OpenAPI document for the external UseWok admin API (v1).
export const QUICKSTART = `# UseWok Admin API v1 — Quickstart
Base URL: https://usewok.com/api/v1
Auth: header "Authorization: Bearer <UseWok API key>" on every request.
Every response: {"ok":true,"data":...} or {"ok":false,"error":{"code","message"}}.
Retry-safe: send header "Idempotency-Key: <unique string>" on POST requests.

## Publish an article (4 calls)
1. GET  /articles?slug=my-slug            -> data is [] or [article]
2. POST /articles  {"edition":"blog","title":"...","slug":"my-slug","body":"<p>HTML</p>","excerpt":"...","seo_title":"...","meta_description":"..."}
   or PATCH /articles/{id_or_slug} with only the fields to change   (saved as draft)
3. POST /articles/{id_or_slug}/publish  {}            -> publish now
   POST /articles/{id_or_slug}/publish  {"at":"2026-12-01T09:00:00Z"} -> schedule
4. Read data.url (public page) and data.live (true when visible now).

## Other calls
GET    /articles?edition=blog|advertise&status=draft|published|scheduled&limit=50
GET    /articles/{id_or_slug}
DELETE /articles/{id_or_slug}
POST   /articles/{id_or_slug}/unpublish
POST   /media {"url":"https://.../image.png"} or multipart field "file" -> data.url ("/media/..."), use in cover/thumb/og_image/body
GET    /site/{notifications|whats-new|promotions|plans} -> list; POST {id?,...} create/update; DELETE /site/{section}?id= (not plans)
GET    /openapi.json

## Article fields
edition (blog|advertise, required on create), title, slug, excerpt, body (HTML), category, author,
cover, thumb, og_image (https URL or /media/...), seo_title, meta_description, canonical_url,
sponsored (bool), scope (default "main"). status/published_at are set by publish/unpublish.

## Errors
401 invalid key · 404 not_found · 409 slug_taken · 400 invalid (see message) · 429 rate_limited (120/min).
`;

const art = { type: "object", properties: Object.fromEntries(["id", "slug", "edition", "scope", "title", "excerpt", "body", "category", "author", "cover", "thumb", "status", "published_at", "seo_title", "meta_description", "canonical_url", "og_image", "created_at", "updated_at", "url"].map((k) => [k, { type: "string" }]).concat([["sponsored", { type: "boolean" }], ["live", { type: "boolean" }]])) };
const env = (data: object) => ({ description: "OK", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, data } } } } });
const ref = { name: "ref", in: "path", required: true, description: "Article id or slug", schema: { type: "string" } };
const idem = { name: "Idempotency-Key", in: "header", required: false, schema: { type: "string" } };
const body = { required: true, content: { "application/json": { schema: art } } };

export const OPENAPI = {
  openapi: "3.1.0",
  info: { title: "UseWok Admin API", version: "1.0.0", description: "Full-access admin API. See GET /api/v1 for the quickstart." },
  servers: [{ url: "https://usewok.com/api/v1" }],
  components: { securitySchemes: { bearer: { type: "http", scheme: "bearer" } }, schemas: { Article: art } },
  security: [{ bearer: [] }],
  paths: {
    "/articles": {
      get: { summary: "List articles", parameters: ["slug", "edition", "status", "limit"].map((n) => ({ name: n, in: "query", schema: { type: "string" } })), responses: { "200": env({ type: "array", items: art }) } },
      post: { summary: "Create a draft article", parameters: [idem], requestBody: body, responses: { "201": env(art), "409": { description: "slug_taken" } } },
    },
    "/articles/{ref}": {
      get: { summary: "Get one article", parameters: [ref], responses: { "200": env(art), "404": { description: "not_found" } } },
      patch: { summary: "Update fields (partial)", parameters: [ref], requestBody: body, responses: { "200": env(art) } },
      delete: { summary: "Delete article", parameters: [ref], responses: { "200": env({ type: "object" }) } },
    },
    "/articles/{ref}/publish": { post: { summary: "Publish now, or schedule with {at}", parameters: [ref, idem], requestBody: { content: { "application/json": { schema: { type: "object", properties: { at: { type: "string", format: "date-time" } } } } } }, responses: { "200": env(art) } } },
    "/articles/{ref}/unpublish": { post: { summary: "Back to draft", parameters: [ref], responses: { "200": env(art) } } },
    "/site/{section}": { get: { summary: "List notifications, whats-new, promotions or plans", parameters: [{ name: "section", in: "path", required: true, schema: { type: "string", enum: ["notifications", "whats-new", "promotions", "plans"] } }], responses: { "200": env({}) } }, post: { summary: "Create or update an entry (send id to update); plans replaces the plan set", parameters: [idem], responses: { "200": env({}) } }, delete: { summary: "Delete an entry by ?id=", responses: { "200": env({}) } } },
    "/media": { post: { summary: "Store an image from a URL or a file", parameters: [idem], requestBody: { content: { "application/json": { schema: { type: "object", properties: { url: { type: "string" } } } }, "multipart/form-data": { schema: { type: "object", properties: { file: { type: "string", format: "binary" } } } } } }, responses: { "200": env({ type: "object", properties: { url: { type: "string" } } }) } } },
  },
};

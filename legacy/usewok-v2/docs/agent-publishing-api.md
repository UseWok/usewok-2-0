# Agent publishing API — usage guide

Base URL: `https://<project>.supabase.co/functions/v1/agent-api` (an optional `/v1` prefix is accepted).

Authentication: `Authorization: Bearer <agent key>`. Keys are hashed, scoped and revocable, and may be limited to specific workspaces. All endpoints return predictable JSON: `{ "success": true, ... }` or `{ "success": false, "error": ... }` with an HTTP status.

## Content format

`content` is Markdown with clean support for headings (`##`, `###`), paragraphs, bold/italic, ordered and unordered lists, links, blockquotes, citations with source URLs, horizontal rules, tables and images with alt text and captions (`![alt](url "caption")`). The workspace and the blog render it with the same editorial renderer, so what an agent writes is what the customer sees.

`intro` is accepted as an alias for `description` and returned alongside it. Preserve headings rather than arbitrary font sizes. Read `/workspaces/:id/instructions` before each production pass: the full `campaign_context` is also included in workspace, deliverable-list, item and task responses. Follow all preferences literally; acknowledge them in at most one sentence, never truncate the instructions or article. Submitted instruction snapshots take precedence over unsubmitted drafts. Company editorial spelling overrides a display-name capitalization preference.

Fill the existing purchased `deliverable_id` slots using PATCH instead of POSTing duplicate slots. Updates to title, intro, body or image invalidate the approved version. Agents cannot set `approved` themselves; publishing and scheduling require customer approval of the current `version`.

## Operator / Publishing receiver contract

The private administration under Agents verifies and replays a real purchased workspace without changing payment, purchase dates, invoices, or public content. Outbound destinations must be configured securely using `OPERATOR_WEBHOOK_URL`, `OPERATOR_WEBHOOK_TOKEN`, `PUBLISHING_WEBHOOK_URL`, `PUBLISHING_WEBHOOK_TOKEN`. Homepage URLs are not receivers. Operator receives at `https://wok-flow-ops.base44.app/functions/usewokWebhook` and Publishing Control at `https://pub-flow-core.base44.app/functions/usewokWebhook`; other hosts, paths and redirects are rejected.

Each POST sends `Authorization: Bearer <receiver token>`, `Idempotency-Key: <event_id>`, and JSON containing `event_id`, `event_type`, `workspace_id`, `client`, `pack`, full `campaign_context`, exact purchased `deliverables` and `placements`. The receiver must persist the event/workspace mapping and return JSON `{ "accepted": true, "event_id": "same event UUID", "workspace_id": "same workspace UUID" }`. This acknowledges durable acceptance, not successful production/publication. Duplicate event IDs return the same acknowledgement. Update the same workspace and slots, never create another client or payment.

The dispatcher starts only after purchased scope is prepared and retries a delivery at most three times in one execution; failures remain visible for audited admin retry. Context hashes prevent sending replaced direction under an older event ID. The active `campaign-automation-process` schedule runs every 15 minutes, recovers expired leases and retries eligible failed jobs up to the attempt limit. Events also wake the dispatcher when its private runtime token has been initialized; if no receiver is configured, no client data is sent. An internal preview never wakes a receiver. The separate admin-controlled account demonstration uses browser-only non-UUID fixtures and never dispatches agents. External generation/publication is not verified: on October 26, the existing Tallyroo test jobs both returned HTTP 500 with no durable acknowledgement and no filled UseWok slots. A receiver's own report does not replace UseWok read-back.

Use separate **delivery** credentials scoped to the purchased workspace, with `editorial:write`, `social:write`, `placements:write`, and optionally `youtube:write`. Existing **administrative** keys cannot read delivery routes and must not be silently broadened. Blog publication credentials remain separate; Publishing must check current-version customer approval before publishing anywhere, including blog-agent, then report the real direct URL.

## Operations

### Publishing Control: UseWok blog

The existing Publishing Control administrative credential may call **blog-agent**, not the delivery API, with explicit `admin:blog:read`, `admin:blog:write`, `admin:blog:media` and `admin:blog:publish` rights. Other administrative keys and Operator delivery credentials do not inherit these permissions.

1. `{"action":"create","post":{"title":"Final title","content":"Complete Markdown","featured":true}}` saves a draft. Creation/update never publishes, including the quick `publish:true` form.
2. `{"action":"get","slug":"returned-slug"}` reads the saved article.
3. After the explicit publication decision, `{"action":"publish","slug":"returned-slug"}` publishes that exact saved revision without another admin review. This is an attributed Publishing Control attestation, never a fabricated human review. Ordinary `blog:publish` credentials still require human editorial review.
4. Read the article back; the response returns its actual stored status, direct URL and `duplicate` on retries. `verified:false` means public URL serving still needs checking. `{"action":"unpublish","slug":"returned-slug"}` returns it to draft.

Empty/placeholder/unsafe/instruction-bearing articles remain blocked. External publication destinations must be active and verified. Client commercial links retain sponsored qualification, and customer-delivery publication still requires current-version customer approval. Existing client orders, article bodies and URLs are not changed by granting permission.

### Create a draft (one request composes a complete article)

```
POST /deliverables
{
  "workspace_id": "<order uuid>",
  "type": "editorial_article",
  "title": "How Acme cuts reporting time in half",
  "description": "Short summary shown in lists.",
  "content": "## The problem\n\n…full article…",
  "image_url": "https://…/cover.jpg",
  "notes": "Editorial notes for the customer.",
  "idempotency_key": "acme-article-1-v1"
}
```

`201 { "success": true, "deliverable_id": "…" }`. Re-sending the same `idempotency_key` returns the existing item with `duplicate: true` — safe to retry.

Types: `editorial_article`, `aeo_article`, `seo_article`, `long_term_seo`, `linkedin_post`, `x_post`, `youtube_video`, `youtube_short`, `directory`, `backlink`, `buyer_placement`, `monthly_report`, `campaign_visual`. Each type requires its scope (`editorial:write`, `social:write`, `placements:write`, `youtube:write`).

### Update a draft

```
PATCH /deliverables/:id
{ "title": "…", "content": "…", "status": "drafting" }
```

Changing `content` automatically bumps `version` and clears the previous approval — a substantively changed draft always goes back through review. `published`/`live` cannot be set here; use the publish route.

### Retrieve drafts

```
GET /workspaces/:id/deliverables?type=editorial_article&status=needs_review
GET /deliverables/:id        → deliverable + review history
```

### Submit for customer review

```
POST /deliverables/:id/submit-review
```

Requires content to be present; moves the item to `needs_review` so the customer sees it in the workspace and the Review pill.

### Read customer feedback

```
GET /workspaces/:id/reviews    → approve / request_changes decisions with comments
GET /workspaces/:id/feedback   → 1–5 ratings with adaptive questions and comments
```

### Schedule an approved item

```
POST /deliverables/:id/schedule
{ "planned_at": "2026-10-28T09:00:00Z" }
```

Only `approved` items can be scheduled — scheduling never bypasses customer approval.

### Publish

```
POST /deliverables/:id/publish
{ "public_url": "https://medium.com/@acme/…", "status": "published" }
```

Customer-visible editorial and social content must be `approved` (or `scheduled`) first; the API returns `409` otherwise. Authority placements (`directory`, `backlink`) report `live` the same way. Re-publishing the same URL is idempotent (`duplicate: true`).

### Publication statuses and public URLs

`GET /workspaces/:id` returns per-status and per-stage counts plus every deliverable with its `status`, `public_url` and `published_at`.

## Errors and validation

- `400` with field-level errors (Zod) for invalid input.
- `403` when the key lacks the scope or workspace access.
- `404` unknown deliverable or workspace.
- `409` state conflicts (not approved, not editable from this status, idempotency conflict).

## A complete agent flow

1. `POST /deliverables` with the full article and an idempotency key.
2. `POST /deliverables/:id/submit-review`.
3. Poll `GET /workspaces/:id/reviews` and `/feedback` until the customer approves or requests changes.
4. On changes: `PATCH /deliverables/:id` with revised content (new version), then submit for review again.
5. Once approved: `POST /deliverables/:id/schedule`, then publish through the real platform and report `POST /deliverables/:id/publish` with the live URL.

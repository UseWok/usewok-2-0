# UseWok External API — integration guide

Base URL: `https://<project>.supabase.co/functions/v1`
Auth: `Authorization: Bearer <agent key>` — keys are hashed, scoped and revocable (Admin → Agent access).

## API 1 — Publication & live URLs (agents push results)

- `POST /agent-api/v1/deliverables` — create an item (idempotent via `idempotency_key`).
- `POST /agent-api/v1/report` — simplest publication report: `{ deliverable_id, status, public_url }`.
- `POST /agent-api/v1/deliverables/:id/publish` — mark published/live with `public_url`.
- Everything lands automatically in the right customer workspace; re-sends update, never duplicate.

## API 2 — Client & workspace provisioning

- `POST /provision-client` (scope `clients:write`)
- Admin → Agent access → **Client workspaces** → Create key. The generated key can access only its own generated workspaces. Blog credentials are separate. Legacy keys with operator-wide access are labelled; revoke and replace them when handing access to an outside application.
- Body: `email`, `brand_name`, `website_url`, `plan` (`growth`, with `growth_once` accepted), `payment_source` (`external_payment` only), optional `payment_reference`, `audience`, `target_market`, `objective`, `positioning`, `channels`, `instructions`, `environment` (`live` or `test`), and a required `idempotency_key`.
- This is an authorized operator grant after an external sale, **not proof of Stripe payment**. It neither charges a card nor creates a Stripe invoice. The database records zero received Stripe money and an audited `external_grant`; Stripe purchases must use verified checkout/webhooks.
- Creates the auth account, organization, paid order, planned delivery items and prefilled instructions.
- App records, plan revision, work items, editable instructions and brief commit in one transaction; a failure rolls those records back. Auth account creation is separate and a retry reuses that identity.
- Returns absolute `workspace_url` (`https://usewok.com/app/impact?workspace=<order UUID>`), `workspace_id`, `order_id`, `customer_id`, `organization_id`, client name/site/domain, dates and `invite_url`. The invite uses `https://usewok.com/invite?workspace=<order UUID>#token_hash=...`: the client explicitly opens it, then the app exchanges the single-use invitation for a normal session. The fragment is removed immediately. Share it privately; do not log or store it in public systems. The plain workspace URL grants no access; its order ID is checked against ownership on every customer read.
- Re-sending the same normalized request with the same `idempotency_key` returns the original workspace (`reused: true`, `invite_url: null`), never overwrites client edits. Keys are unique per credential. HTTP `202` means creation is in progress: retry after two seconds. HTTP `409` means different details reused the same key. A failed request can be retried with its original key.
- If the first response was lost or the invitation expired, POST `{"action":"invite","idempotency_key":"your-original-key"}` to issue a fresh private invitation for that credential's active workspace. Do not refresh invitations automatically on normal retries.
- Only the newly-created account's original credential can renew an unused invitation. Once the client signs in, use normal sign-in/password recovery instead; renewal returns HTTP `403`.
- If the email already belongs to an account, the workspace is attached and `invite_url` is `null`; the client signs in normally. Invitations are issued only for accounts created by that same credential and never after the client's first sign-in.

```json
{
  "email": "client@example.com",
  "brand_name": "Client company",
  "website_url": "https://example.com",
  "plan": "growth",
  "payment_source": "external_payment",
  "payment_reference": "external-sale-123",
  "audience": "SaaS founders",
  "target_market": "France",
  "objective": "Reach qualified buyers",
  "channels": ["LinkedIn", "X"],
  "instructions": {"advantages":"Human support", "keywords":"SaaS, analytics", "avoid":"Unverified claims"},
  "idempotency_key": "external-client-123-v1"
}
```

Optional instruction fields: `markets`, `audience`, `features`, `advantages`, `competitors`, `keywords`, `topics`, `avoid`, `additional`. Company name and website come from the required top-level fields. Client editing still uses the existing revision-checked saves and dated submissions; retrying provisioning never changes those edits.

## API 3 — Scheduling app sync
### Automatic directory URL

- `GET /agent-api/v1/workspaces/:id/directory` accepts the same `clients:write` credential that created the workspace (or a placement credential), restricted to assigned active workspace IDs.
- Returns `success`, `workspace_id`, `directory_status`, and `directory_url`. The URL is `null` until published; poll on demand or slowly, never treat a candidate URL as a publication.
- Provisioning also returns these fields plus `directory_candidate_url`, a planned address rather than publication evidence.
- Only verified live workspace creation or an explicit staff import queues publication; no public submission. Missing images are allowed. Three links are not three independent referring domains, an indexing guarantee, or a DR guarantee.
- `/directory` and `/directory/<slug>` are public pages; site builds emit crawlable HTML and sitemap entries. New listings are immediately readable through the app/API, but same-origin static HTML refreshes on the next publish.

- `GET /agent-api/v1/workspaces` — campaigns with progress counts.
- `GET /agent-api/v1/workspaces/:id/deliverables?type=&status=` — planned content, dates, statuses, URLs.
- `POST /agent-api/v1/webhooks/automation` — `{ action: "create" | "update" | "publish", ... }` to push scheduled items, date changes, statuses, published URLs and errors.
- `POST /agent-api/v1/report` — status/URL updates and error states per item.

New workspace credentials are checked on every list, item read, task read, create and update. Archived/unpaid orders are rejected. Create retries are workspace/type-checked; collisions return a conflict rather than another client's ID. Re-reporting an already published URL is a no-op; ordinary updates are assignments, not a durable exactly-once transaction, so do not describe all writes as exactly-once. Customers still read only their owned workspace through existing policies.

## Verification and rollout

- October 19 QA: two simultaneous identical creation requests returned `202` + `201` in 2.70 seconds, creating one workspace; retry reused it and changed details returned `409`. These are individual hosted-function measurements, not a latency guarantee or production load test.
- The private invitation reached the authenticated, prefilled workspace in 1.97 seconds in the preview. Client instructions and editable brand brief were saved and read back after reload; provisioning retries preserved those edits.
- Two orders on one account were checked: each URL opened its own order, saving one workspace's name left the other unchanged. A real customer session could not read an unrelated order; signed-out workspace links disclosed no private workspace. Existing accounts received no invitation token, and first-sign-in accounts could not renew one.
- No payment or email was sent in QA. Database metrics showed no resource exhaustion; parallel workspace reads and idle-only page preloads reduce avoidable waiting. Full published-site traffic/load performance is not established by these checks.
- Republish the frontend before sharing `/invite` links. The external client-creation application still needs its server-side integration using a newly scoped key from Agent access. Old global credentials remain compatible; review/revoke and replace them before giving credentials to outside apps.
- New workspace creation does not use Notion. Existing Notion records have not been imported; that needs the actual export/content and field mapping, not a new Notion dependency.

### Authority checks (October 19)

- Signed-in saved-card confirmation was exercised against Stripe test billing: $49 monthly terms, paid intent, one invoice payment record, one cycle, ten planned items, Current/date readback, and cancellation at period end.
- A duplicate signed test invoice notification returned 200 without a second payment or cycle. Future test renewal was stopped; no live customer was charged or cancelled.
- Live price availability was checked; live purchase, bank verification, future automatic renewal and invoice inbox receipt remain unverified. A customer may need bank verification; UseWok never stores raw card data.

# Premium founder-focused workspace: checklist, review flow, Write → Review → Send

Goal: make the workspace a premium, honest, founder-focused campaign experience — without redesigning the app or breaking existing billing, auth, packs, Crisp or admin tools. Everything reuses current tables, RPCs and components where they exist.

## What already exists (reused, not rebuilt)
- Approval flow: `deliverables` + `deliverable_reviews` + `review_deliverable` RPC; `WorkDetails.jsx` / `DeliverableDetails.jsx` review UI.
- Campaign studio: `Brief.jsx` + `campaign-personalization.js` (Ambiance/Images/Voice/Stories/Focus), server-side save via `save_client_instructions` / brand brief.
- Free workspace: `onboarding_sessions` answers, `free-workspace.js` previews, `usePaidWorkspace` / `useCustomerDeliverables` hooks.
- Agent API: `agent-api` edge function with scoped hashed keys; `blog-agent` for articles.
- 48-hour rule: `briefState()` in `work-items.js` already computes the window.
- Crisp: `CrispChat.jsx` gated to workspace routes (anchor point for the floating pills).

## 1. Floating "Get started · 0/5" checklist (new)
- New table `onboarding_checklist` (user_id, workspace_id nullable, step key, completed_at, dismissed) with RLS + GRANTs; completion written server-side only by real actions (questionnaire saved, campaign prefs saved, channels chosen, review viewed, pack purchased).
- New `GetStartedChecklist.jsx`: white floating panel bottom-right, immediately left of Crisp; numbered circular steps, 5 progress segments, one expanded step, compact black buttons, collapse + dismiss. Non-blocking; resumes after sign-in.
- Steps: Add your SaaS (auto-completed from questionnaire), Make it yours, Choose your distribution, Review your setup, Launch your campaign (existing Stripe flow).
- After purchase: swaps to campaign actions (complete brief, review first draft, approve) driven by real deliverable states.

## 2. First visit & Free workspace
- Dismissible welcome panel inside Overview ("Your SaaS is ready." + Personalize / See packs), using saved questionnaire details; dismissal persisted server-side.
- Free users keep the real workspace design with honest empty states; no invented progress, no fake articles/approvals. Production stays locked behind verified payment or authorized complimentary activation.

## 3. Work page improvements (layout preserved)
- "Ready for your review" compact section at top, shown only when real deliverables are `needs_review`.
- Article detail view upgraded: full formatted preview via existing `ArticleBody` renderer (images, links, citations), editorial notes, comments, approval history, live URL when published.
- Optional manual text editing: clean rich-text editor, saves as a new version (original preserved); an edited draft is never auto-approved.
- Planned items keep clearly-labeled placeholder titles until real researched titles exist; statuses stay accurate (submitted ≠ accepted, draft ≠ delivered).

## 4. Write → Review → Send (articles)
- New `ArticleStudio` (admin + authorized agents): three steps.
- Write: rich-text editor (H1–H3, bold/italic, lists, links, blockquotes, citations with source URLs, rules, tables, images with alt/captions, upload + media library), continuous draft saving, version history.
- Review: full visual preview + publication-readiness checklist (content present, images described, links valid, claims reviewed, destination selected, customer approval). Errors block publishing; recommendations don't.
- Send: destination selector — UseWok Blog enabled (real); Medium/Hashnode/LinkedIn Articles/X Articles shown as "Not connected" and disabled until a real tested integration exists. Per-destination status + public URL. Never publish without explicit customer approval of the exact version.

## 5. Social content
- Same Write → Review → Send pattern; customer-facing selector shows only X and LinkedIn, enabled only where publishing is real. Bluesky/Mastodon/Threads hidden until implemented. Per-channel adapted copy, preview, approval, status. No fabricated metrics.

## 6. Compact "Review · N" feedback pill
- Floating pill left of the checklist, visible only when real drafts await the customer.
- Small floating panel (360–420px, responsive): article title, read link, 1–5 rating with adaptive follow-up question, optional comment, request-change and edit-draft actions. 5/5 never auto-approves; separate explicit "Approve for publication".
- New table `deliverable_feedback` (deliverable_id, version, rating, comment, author, created_at) with RLS; admin sees all feedback and gets a `notify_staff` notification on submission.

## 7. Campaign customization (IKEA effect, layout preserved)
- Extend existing studio with: key features/use cases, competitors, verified vs prohibited claims and words to avoid, audience/editorial direction, article type (walkthrough/review/comparison/guide/founder story), image preferences, channels, cadence.
- Defaults prefilled from the questionnaire. All preferences saved server-side; if the campaign already started, changes create a visible admin update request (not a silent local variation). Customer always sees "received" state.

## 8. Publishing cadence
- Preferences: 1–4 articles/day and 1–4 posts/day (default 3/3), stored in the brief; uses onboarding audience/timezone. Shown as preferences, not promises; only fully prepared + approved + eligible content is scheduled; unmet cadence shows the reason and nearest realistic schedule.

## 9. Campaign start & 48-hour rule
- Keep existing `briefState` window: customer can adjust specs for 48h after payment; afterwards preparation may start from questionnaire + saved preferences. The rule never authorizes publication without approval. Preparation / review / scheduling / publication stay clearly separated.

## 10. Overview personalization & honest analytics
- Subtle customization saved server-side (`user_workspace_preferences`): chart accent from a restrained palette, planned-vs-delivered toggle, metric selection, compact/detailed charts, optional widgets.
- Real metrics only: published items, approved/pending work, directory submissions vs accepted. No fabricated rankings, indexation, impressions or traffic. "Published" and "Indexed" stay separate. Benchmarks omitted entirely (no real opt-in data yet).

## 11. Agent publishing API
- Extend `agent-api` with documented, scoped operations: create/update/get/list drafts, add image, submit for review, read feedback, revise, mark approved, schedule, publish to enabled destinations, retrieve statuses/URLs.
- Structured block content (headings, rich text, citations, lists, tables, links, images), stable IDs, idempotency keys, version history, validation with clear errors. Auth/secrets server-side only; customers never reach admin endpoints. Short usage guide with examples in `docs/`.

## 12. Reliability
- No placeholder buttons or simulated activity; every control does something real. Approval tied to an exact version; substantive edits require renewed review. Publication auditable, duplicate sends prevented. Mobile-responsive, keyboard-accessible, readable contrast.

## Technical notes
- New migrations: `onboarding_checklist`, `deliverable_feedback`, deliverable version/destination columns — each with GRANT + RLS in the same migration.
- New components live in `src/components/workspace/` (follow its AGENTS.md); styles in existing workspace CSS files; deep-black primary, never red; `index.html` untouched (frozen).
- Delivery order: (1) Work detail + article preview, (2) review/feedback/approval, (3) floating checklist, (4) free personalization, (5) Write → Review → Send, (6) agent API + destinations, (7) overview customization.
- Verification: targeted bun tests for new rules (checklist completion, feedback rating, cadence defaults, version-tied approval), build check, and a Playwright pass over the workspace flow.

# Editorial and SEO audit — November 1, 2026

## Current inventory

- 186 article records remain: 50 drafts and 136 due published records.
- Published records comprise 110 main-host articles, 25 client-publication articles and one intentional read/import copy.
- The replacement main sitemap has 131 URLs: 110 articles, 18 directory pages and three public entry pages. All 131 were verified HTTP 200 on the live host before inclusion; generated HTML subsequently passed canonical, robots, noindex and internal discovery checks.
- Current article documents: 136 generated. Excluding the read copy, 135 passed the technical public-article validator. This checks generated documents, not actual delivery on client hosts.
- 55 private entry documents carry static noindex; authorization and app routes are unchanged.
- All 25 current client-host article URLs return HTTP 302 to the main hostname. They are not directly technically indexable at their intended addresses. No client sitemap is emitted for these seven failing hosts.

## Editorial intervention

- The empty `https://usewok.com/blog/sans-titre` record was removed by an authenticated, audited administrator operation. Its exact approved alias `https://usewok.com/blog/sans-titre-mvdgck4n` no longer forwards to it. Audit snapshots and public retired-URL identities are retained.
- `article-17` contains usable prose and was not deleted. It is retained as a draft for a real editorial title and review; its URL has not been renamed.
- Nine instruction-bearing articles are retained as drafts. Explicitly labelled production blocks were moved into an admin-only table; original removed blocks are retained there. Public prose, evidence links and article URLs were not rewritten. Extracted SEO values fill only previously empty SEO fields.
- Ten withdrawn articles require a human to verify information, links and visuals before republishing. No one has claimed that these facts or images were fully verified automatically.
- Individual noindex and return-to-draft controls are available. Formerly published drafts receive generated static noindex entry documents, without removing other articles.

## Permanent controls

- Placeholder titles such as Sans titre, Article 17 and Slot 12 cannot be published.
- Production markers in public fields block publication; internal instructions are stored separately with admin-only access.
- Topic similarity raises an editor warning; it is not an automatic duplicate-deletion policy.
- Review attestation is signed against the current article fields. Changed public content requires renewed review. Server checks apply even to privileged agent writers; agents cannot attest their own review.
- Stored client domains/publications cannot downgrade purchased promotional links from sponsored. Independent editorial references retain ordinary href links. Read/import formatting remains separate.
- Meta title and description are saved and included in static article heads as well as the browser article view.
- Article lastmod uses stored content_updated_at, with publication date fallback. Administrative-only saves do not manufacture freshness; migration preserves previous stored timestamps rather than inventing historical dates.
- The frozen homepage source is untouched. Its hidden block of 278 external badge images / 340 links is removed from delivered HTML through the HTML transform. The footer's one FrogDR badge is limited to the homepage and lazy-loaded; blog/client/private pages do not load it.
- Public RSS excludes invalid/noindex/read entries. The main feed sitemap serves the published main sitemap rather than combining unrelated host URLs. Per-client sitemap output is host-specific and withheld when direct hosting fails.

## Google status: known versus unknown

There is no confirmed complete current index inventory. Sitemap submission counts and traffic reports are not proof of indexing.

For the 135 current public article identities, stored URL inspections match 65 exact canonical URLs: 15 Submitted and indexed, 31 duplicate/canonical selection, five discovered/not indexed, one crawled/not indexed and 13 unknown to Google. The remaining 70 lack matching inspected evidence. These stored inspections range from October 26 to November 1 and must not be treated as a fresh whole-site verdict.

Fresh inspection before withdrawal found `/blog/sans-titre` and `/blog/article-17` indexed despite their editorial defects. The legacy `sans-titre-mvdgck4n` inspection reported a duplicate with Google's canonical pointing at `/blog/article-17`; its current database redirect pointed to `/blog/sans-titre`. This mismatch was recorded, not silently used to rename a good article.

## Verification completed

- 55 selective regression tests passed, including six rollback-only server-guard tests.
- Authenticated editor flow: private-field save/reload; extracted SEO values save/reload; publication refused without review; explicit three-part review then public noindex fixture read-back succeeded. Temporary articles and retired test identities were removed.
- Blog and editor checked at 390, 820 and 1680 pixels: no horizontal overflow and no JavaScript errors. Mobile article images were checked after loading.
- Generated output validation: 131 public URLs, 55 private documents, four URL variants, zero failures. Article validation: 135 public documents, zero failures.
- Latest automatic application checks: build OK. No new complete production bundle build was manually run; the existing production generators were exercised separately in temporary staging.
- blog-agent and feeds deployed successfully. Live RSS returned HTTP 200 with 50 entries; import article returned HTTP 200 with intentional noindex,nofollow; client sitemap correctly returns 503 while its host redirects.

## Remaining blockers and precise next steps

1. **Publish the frontend corrections once approved.** The live sitemap still has 141 URLs. Static noindex withdrawals, SEO metadata and badge removal are local/generated corrections awaiting publication, even though the database withdrawal is already effective. After publication, rerun the live validator and submit the sitemap only because its contents changed.
2. **Restore direct serving for the seven client publication hosts.** Their 25 article URLs currently receive hosting-level 302 redirects to usewok.com. Preserve their current URLs/content; remove the hosting redirect only through supported domain configuration. Per-host sitemaps must not claim these URLs are HTTP 200 until this is confirmed.
3. **True 301/308 and 404/410 responses require the hosting layer.** Legacy forwarding documents currently return HTTP 200 with meta refresh/JavaScript, not HTTP 301/308. Lovable does not process Netlify _redirects or _headers files. Generated noindex exclusions are a safe interim measure, not a substitute for a real status code. No fake redirect configuration was added.
4. **Human review of the ten retained drafts.** Nine have separated production metadata; Article 17 still needs its verified title. Preserve good content; do not claim editorial truth/image rights were automatically validated.
5. **Evidence-only references `/methodology`, `/evidence`, `/fairness`.** Ordinary fetches returned HTTP 200 because of the SPA fallback, not proof that these are substantive pages. Supplying real supporting material or approving exact link replacements remains necessary; no destinations or article claims were invented.
6. **Complete indexing measurement.** Inspect only selected or changed exact canonical URLs with the verified property, respect quotas, and retain unknown states. Neither sponsored links nor clean technical eligibility guarantees Google indexing or ranking.
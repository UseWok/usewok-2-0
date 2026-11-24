# UseWok V2 import report

## READY FOR IMPORT

**No.** The portable build succeeds, the canonical routes stay on the V2 frontend, and the archive is intact. Import is still blocked by third-party resources that were not replaced.

## READY FOR PRODUCTION

**No.** Authentication, administrator persistence and payments have no configured backend. They fail in the open and do not report success.

## What this pass kept

The canonical V2 routes from the previous pass are unchanged. `index.html` is unchanged. SHA-256: `240b7d89bb32008b02882799249c8820e70fd984ad09d95635556c4bcb311486`.

`npm run build` completes with no backend environment. It does not call the live project. `npm run build:import:local` is only the localhost test. An empty `VITE_SUPABASE_URL` leaves the client unconfigured. A sign-in attempt then shows: “No isolated backend is configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. The request was not sent.” Administration without a session is still the ordinary 404.

## V1 frontend removed

328 page and component files that the V2 entry does not import were deleted, including the old landing, login, pricing, workspace and admin screens. `src/pages/AgentConsent.jsx` and the V2 admin, auth and UI modules that the entry still imports remain. Shared account, order and server code under `src/lib` and `supabase/` was kept. The old TwentyOne stylesheet is no longer part of `npm run build`.

## Commercial wording

Visible claims that described an ecommerce-intelligence subscription were replaced in the V2 HTML with the SaaS SEO, AEO and GEO offer: Starter €89 / €189 / €499, Professional €169 / €349 / €999, Business €299 / €629 / €1,799, for 30 days, 90 days or one year, with no automatic renewal. Historical pack prices were not edited.

At 1440×900, frozen `/pricing` after those sentence changes differs from the earlier frozen capture of the same page by 341,715 of 1,296,000 pixels (26.3669%). That difference is the wording change. The earlier five-resolution comparison, with zero differing pixels, remains the measurement from before this text correction. No separate reference screenshots exist for the other pages, so this pass does not claim pixel-perfect fidelity for them.

The saved page chrome still contains Trendtrack navigation such as “Ads Library”, “Made by Toinou”, and images from `cdn.prod.website-files.com`. Those were left in place because replacing them would replace the layout. Attribution was not removed.

## Blog

The catalog has 45 articles, 45 unique slugs, 8 categories, and a body on every article. All 45 are `edition: "advertise"`. The Advertise page shows five featured cards plus a grid counted as “40 sur 40”. Five plus 40 is 45. Official has no articles in this catalog, so its grid is empty. No Renderly article is present in the catalog.

## Archive

`~/Desktop/UseWok-V2-Import-FINAL.zip` excludes Git history, `node_modules`, `dist` and caches. Reference archives were not modified. Nothing was published or deployed.

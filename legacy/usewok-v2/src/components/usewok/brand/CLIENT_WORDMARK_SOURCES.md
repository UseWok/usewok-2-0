# Client wordmark sources

These marks come from first-party website source, never screenshots, crops or image tracing. Rendering is inline SVG in `ClientWordmarks.jsx`; no remote assets are requested by the logos.

- IdeaVibes: https://ideavibes.ai/logo.svg — original full lockup, original paths/transforms, gradient recolored to currentColor.
- MonoDesk: https://www.monodesk.com/assets/logo-lockup-white.svg — original full lockup and paths, white paint recolored to currentColor.
- Convert Case: https://convertcase.net/img/logo.svg?v=7a86cc16 — identified in the official homepage HTML. Original paths retained, internal symbol references expanded to avoid ID collisions. Background-only colored tiles omitted to preserve the negative-space mark in monochrome; foreground geometry unchanged.
- SpaceSphere: https://spacesphere.sygnito.com/en/live — official header uses a 22px circle with 1.5px border and 6px center dot, 10px gap, and Space Mono Bold wordmark at 16px. Original Space Mono font outlines converted directly to paths (not traced) so no font request or fallback changes the wordmark. Official CSS: `/_next/static/css/0dc9dbc12fdb10ab.css` and `/_next/static/css/692aea40686ac51f.css`. The letter spacing from the original is baked into glyph placement rather than applied globally.

Only monochrome paint and display size change. Do not replace these with the legacy screenshot-based `.png.asset.json` logos.
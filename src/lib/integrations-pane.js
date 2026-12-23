// Settings → Integrations, drawn on the server from the catalog: a grid of tiles per section, in the
// window's own group style. tt-int3.js only marks what is connected and opens the connect windows.
import { CATALOG, GROUPS, publicCatalog } from "@/lib/integrations-catalog";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function logo(p) {
  const img = (src, dark, cls = "") =>
    `<img alt="" src="${esc(src)}" class="${cls}${dark ? " tt-i3-lt" : ""}" loading="lazy" decoding="async">` +
    (dark ? `<img alt="" src="${esc(dark)}" class="${cls} tt-i3-dk" loading="lazy" decoding="async">` : "");
  if (p.stack) {
    const shown = p.stack.slice(0, 3);
    // every builder (name, logo, dark logo) for the dark list shown on hover (tt-int3.js)
    const all = esc(JSON.stringify(p.stack.map((s) => [s.name, s.logo, s.dark || ""])));
    return `<span class="tt-i3__logo tt-i3__logo--stack" aria-hidden="true" data-stack="${all}">${shown.map((s) => `<span class="tt-i3__chip">${img(s.logo, s.dark)}</span>`).join("")}<i class="tt-i3__dot"></i></span>`;
  }
  return `<span class="tt-i3__logo" aria-hidden="true">${img(p.logo, p.dark, p.mono ? "tt-i3-mono" : "")}<i class="tt-i3__dot"></i></span>`;
}

function tile(p) {
  return (
    `<button type="button" class="tt-i3" data-int="${p.id}" data-mode="${p.mode}" data-name="${esc(p.name)}" data-sub="${esc(p.sub)}">` +
    logo(p) +
    `<span class="tt-i3__txt"><span class="tt-i3__name">${esc(p.name)}</span><span class="tt-i3__sub">${esc(p.sub)}</span></span>` +
    `<span class="tt-i3__cta" aria-hidden="true">Connect</span></button>`
  );
}

function group(id, title, textLine, body) {
  return (
    `<div data-slot="settings-group" class="flex flex-col gap-2" data-int-group="${id}"${id === "connected" ? " hidden" : ""}>` +
    `<div class="flex items-start justify-between gap-4 pb-1"><div class="flex min-w-0 flex-col gap-0.5">` +
    `<h3 data-slot="settings-group-title" class="text-lead font-semibold text-foreground">${esc(title)}</h3>` +
    `<p data-slot="text" class="text-body text-muted-foreground">${esc(textLine)}</p></div></div>` +
    `<div class="tt-i3-grid" data-int-grid="${id}">${body}</div></div>`
  );
}

import { integrationOrigin } from '@/lib/integration-origin';
export function integrationsPane() {
  const sections = GROUPS.map((g) => group(g.id, g.title, g.text, CATALOG.filter((p) => p.group === g.id).map(tile).join(""))).join("");
  const data = JSON.stringify(publicCatalog()).replace(/</g, "\\u003c");
  return (
    `<div data-slot="settings-pane" class="flex flex-col gap-8" data-testid="settings integrations" data-tt-int3 data-integration-origin="${esc(integrationOrigin)}">` +
    `<a href="/docs" target="_blank" rel="noopener" class="text-body text-muted-foreground hover:text-foreground self-start">Integration guides ↗</a>` +
    group("connected", "Connected", "Active on this workspace. Click one to manage it.", "") +
    sections +
    `<script type="application/json" id="tt-int3-catalog">${data}</script></div>`
  );
}
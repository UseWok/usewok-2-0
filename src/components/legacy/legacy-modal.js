import { legacySheets } from "@/components/legacy/legacy-assets";

// The original workflow window adds itself to <body>; it is moved at once (before any paint) into a full-screen
// shadow layer that carries the workspace's styles, so it renders exactly as in the original workspace.
let layer = null;

export function legacyModalLayer(dark) {
  if (layer) { layer.inner.classList.toggle("dark", !!dark); return Promise.resolve(); }
  return legacySheets().then((sheets) => {
    if (layer) return;
    const host = document.createElement("div");
    host.setAttribute("data-legacy-layer", "");
    host.style.cssText = "position:fixed;inset:0;z-index:70;pointer-events:none";
    const root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = sheets;
    const inner = document.createElement("div");
    inner.className = `tt-lg tt-dftv${dark ? " dark" : ""}`;
    root.appendChild(inner);
    document.body.appendChild(host);
    const move = (n) => { if (n.nodeType === 1 && n.matches(".tt-dfm, .tt-dftip")) inner.appendChild(n); };
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach(move))).observe(document.body, { childList: true });
    layer = { host, inner };
  });
}
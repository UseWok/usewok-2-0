// The original workspace's Defense code, reused as it is: its stylesheets (the workspace's own build and the
// Defense sheets) and its scripts (icons, model, cards, the agent stream, the workflow window). The styles are
// shared by every shadow root that shows original markup, so none of them can leak into the rest of the app.
const CSS = [
  "/tt-img/8a0fc0a2def3bf08.css",
  "/tt-ai.css?v=9",
  "/tt-df-tv.css?v=1",
  "/tt-df-tv3.css?v=12",
  "/tt-df-tv4.css?v=10",
  "/tt-df-tv5.css?v=1",
  "/tt-df-modal.css?v=1",
];
const JS = ["/tt-df-icons.js", "/tt-df-model.js", "/tt-df-card.js", "/tt-df-banner.js", "/tt-df-activity.js", "/tt-df-stream.js", "/tt-df-flow.js"];

// inside a shadow root :root and body match nothing: the workspace tokens go on the host, the body rules on the wrapper
const scope = (t) => t.replace(/:root\{/g, ":host{").replace(/(^|\})body\{/g, "$1.tt-lg{");

// how the original markup sits inside this app: the stream flows with the page instead of scrolling in a TV frame
const EMBED = `:host{background:transparent!important;display:block}
.tt-lg{color:var(--foreground);font-family:var(--default-font-family,Inter,ui-sans-serif,system-ui,sans-serif);-webkit-font-smoothing:antialiased}
.tt-lg.tt-dftv{min-height:0}
.tt-lg .tt-dfs{position:relative;inset:auto}
.tt-lg .tt-dfs-sc{overflow:visible}
.tt-lg .tt-dfs-col{max-width:none;padding:0}
.tt-lg .tt-dfs-log{padding:4px 0 24px!important}
.tt-lg .tm-dfa{display:grid;gap:12px;padding-top:8px}
.tt-lg.tt-dftv[data-rail] nav[data-testid="scroll views"]{background:transparent!important;border-radius:0!important}
.tt-lg.tt-dftv[data-rail] .tt-dfn-dot{box-shadow:0 0 0 2px var(--background)}
.tt-lg.tt-dftv[data-rail][data-nav-open] .tt-dfn-sub>div>a{padding-left:1.75rem!important}
.tt-lg .tm-dfa .tt-dfs-bi-ic{color:var(--foreground)!important;background:var(--muted)!important}
.tt-dfm,.tt-dftip{pointer-events:auto}`;

let scriptsP = null, sheetsP = null, injected = "";

function addScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.async = false;
    s.onload = ok; s.onerror = () => fail(new Error(`Could not load ${src}`));
    document.head.appendChild(s);
  });
}

/** Loads the Defense scripts once, in order; the styles they add to the page are kept for the shadow roots. */
export function legacyScripts() {
  if (window.ttDfStream && window.ttDfFlow) return Promise.resolve();
  if (!scriptsP) {
    const before = new Set(document.head.querySelectorAll("style"));
    scriptsP = JS.reduce((p, src) => p.then(() => addScript(src)), Promise.resolve()).then(() => {
      injected = [...document.head.querySelectorAll("style")].filter((s) => !before.has(s) && s.id !== "tt-df-modal-css").map((s) => s.textContent).join("\n");
    });
    scriptsP.catch(() => { scriptsP = null; });
  }
  return scriptsP;
}

/** One set of constructed stylesheets, shared by every shadow root. */
export function legacySheets() {
  if (!sheetsP) {
    sheetsP = Promise.all([legacyScripts(), ...CSS.map((u) => fetch(u).then((r) => (r.ok ? r.text() : "")))]).then(([, ...texts]) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(scope(texts.join("\n")) + "\n" + injected + "\n" + EMBED);
      return [sheet];
    });
    sheetsP.catch(() => { sheetsP = null; });
  }
  return sheetsP;
}
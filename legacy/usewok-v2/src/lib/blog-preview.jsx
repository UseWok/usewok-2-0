import React from "react";
import { blogThemeCss, BLOG_FONTS_URL } from "../../supabase/functions/_shared/blog-themes.js";
import { BLOG_EXTRA_CSS, BLOG_LAYOUT_CSS, blogAppearance, blogCustomCss } from "../../supabase/functions/_shared/blog-custom.js";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const day = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const FONTS = BLOG_FONTS_URL;

/**
 * The hosted blog home (same markup and stylesheet as the client-blog renderer: header, hero, latest rows),
 * with this look's theme CSS and the saved/unsaved customisation. No scripts.
 */
export function blogHomeHtml({ themeId, accent = null, custom = null, scheme = null, name = "", tagline = "", logo = "", posts = [] }) {
  const brand = name || "Your blog";
  const mark = logo ? `<img class="uwb-logo" src="${esc(logo)}" alt="" height="32">` : `<span class="uwb-mark">${esc(brand.charAt(0))}</span>`;
  const rows = posts.length
    ? `<h2 class="uwb-home__label">Latest articles</h2><ul class="uwb-rows is-grid">${posts.map((p, i) => `<li${i === 0 ? ' class="is-feat"' : ""}><a>${p.image ? `<span class="uwb-cardmedia"><img alt="" src="${esc(p.image)}"></span>` : `<div class="uwb-cardmedia is-empty">${esc(brand.charAt(0))}</div>`}<div class="uwb-cardtext"><time>${esc(day(p.published_at))}</time><strong>${esc(p.title)}</strong>${p.description ? `<span>${esc(p.description)}</span>` : ""}</div></a></li>`).join("")}</ul>`
    : `<p class="uwb-empty">No articles yet.</p>`;
  const css = `${blogThemeCss(themeId, accent, scheme || blogAppearance(custom, themeId))}${BLOG_EXTRA_CSS}${BLOG_LAYOUT_CSS}${blogCustomCss(custom, themeId, accent, scheme)}html,body{overflow:hidden}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>${css}</style></head><body><header class="uwb-top"><a class="uwb-brand">${mark}${esc(brand)}</a><a class="uwb-btn is-ghost">Visit site</a></header><section class="uwb-hero"><div class="uwb-hero__in"><p class="uwb-hero__kicker"><i></i>Blog</p><h1>${esc(brand)}</h1><p>${esc(tagline || `Articles by ${brand}.`)}</p></div></section><main class="uwb-home">${rows}</main></body></html>`;
}

/** Renders the home at desktop width (1200 px) and scales it to its box, so a card shows the real page, not a drawing. */
export function BlogHomeFrame({ html, width = 1200, title = "Blog preview" }) {
  const box = React.useRef(null);
  const [scale, setScale] = React.useState(0.25);
  React.useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setScale(Math.max(0.1, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return <div ref={box} className="absolute inset-0 overflow-hidden" aria-hidden="true">
    <iframe title={title} srcDoc={html} sandbox="" tabIndex={-1} loading="lazy" className="pointer-events-none origin-top-left border-0" style={{ width, height: `${100 / scale}%`, transform: `scale(${scale})` }} />
  </div>;
}

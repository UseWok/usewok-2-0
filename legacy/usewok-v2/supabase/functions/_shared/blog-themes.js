// Hosted blog looks. One token set per theme feeds both the in-app gallery miniatures and the
// public blog renderer, so what a customer picks is exactly what readers see.
const SANS = "Geist, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF = "Newsreader, 'Iowan Old Style', Georgia, 'Times New Roman', serif";
const MONO = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const DISPLAY = "'Archivo Black', 'Arial Black', Impact, sans-serif";
// One typeface pair per look, so every look has its own identity (owner request, Nov 12).
const FRAUNCES = "Fraunces, 'Iowan Old Style', Georgia, serif";
const FIGTREE = "Figtree, ui-sans-serif, system-ui, sans-serif";
const GROTESK = "'Space Grotesk', ui-sans-serif, system-ui, sans-serif";
const ARCHIVO = "Archivo, ui-sans-serif, system-ui, sans-serif";
const SCHIBSTED = "'Schibsted Grotesk', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const COURIER = "'Courier Prime', 'Courier New', ui-monospace, monospace";
const DMSERIF = "'DM Serif Display', Georgia, serif";
const WORK = "'Work Sans', ui-sans-serif, system-ui, sans-serif";
/** Every typeface the looks use, loaded once by the public blog and the in-app previews. */
export const BLOG_FONTS_URL = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;600&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&family=Archivo+Black&family=Archivo:wght@400;500;600&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Figtree:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&family=Schibsted+Grotesk:wght@400;500;600;700&family=Courier+Prime:wght@400;700&family=DM+Serif+Display&family=Work+Sans:wght@400;500;600&display=swap";

// Each look carries two complete token sets (light, dark); `t` stays the light set for older callers.
// Light faces are the original looks (before Nov 12); dark faces serve the Auto/Dark appearance.
// bg = page, paper = card, ink = text, muted = secondary text, line = border, accent = primary.
// darkFirst looks open dark when the owner chose nothing; an explicit Light (owner or reader) gets a real light face.
const look = (id, name, tone, base, light, dark, darkFirst = false) => ({ id, name, tone, darkFirst, light: { ...base, ...light }, dark: { ...base, ...dark }, t: { ...base, ...light } });
const MIDNIGHT = { bg: '#0a0a0a', paper: '#171717', ink: '#fafafa', muted: '#a1a1a1', line: '#2a2a2a', accent: '#fafafa' };
export const BLOG_THEMES = [
  look('mailcheap', 'Essential', ['#fafafa', '#0a0a0a', '#737373'], { head: SANS, body: SANS, weight: 600, radius: 16, upper: false },
    { bg: '#fafafa', paper: '#ffffff', ink: '#0a0a0a', muted: '#737373', line: '#e5e5e5', accent: '#0a0a0a' },
    { bg: '#0a0a0a', paper: '#171717', ink: '#fafafa', muted: '#a1a1a1', line: '#262626', accent: '#fafafa' }),
  look('broadsheet', 'Broadsheet', ['#f6f1e7', '#1a1a1a', '#8a7f6a'], { head: SERIF, body: SERIF, weight: 600, radius: 2, upper: false },
    { bg: '#f6f1e7', paper: '#fbf8f1', ink: '#1a1a1a', muted: '#6f6553', line: '#d9cfbb', accent: '#1a1a1a' },
    { bg: '#16120e', paper: '#201a15', ink: '#ece4d6', muted: '#a89c88', line: '#3a3128', accent: '#ece4d6' }),
  look('garden', 'Garden', ['#f1f5ee', '#1f3b2c', '#6b8f71'], { head: FRAUNCES, body: FIGTREE, weight: 500, radius: 14, upper: false },
    { bg: '#f1f5ee', paper: '#ffffff', ink: '#1f3b2c', muted: '#5b7462', line: '#d6e2d3', accent: '#3f7a52' },
    { bg: '#0f1f17', paper: '#16291f', ink: '#dcebd9', muted: '#8fae97', line: '#24392d', accent: '#7fbf8e' }),
  look('midnight', 'Midnight', ['#0a0a0a', '#fafafa', '#a1a1a1'], { head: GROTESK, body: SANS, weight: 600, radius: 16, upper: false },
    { bg: '#ffffff', paper: '#fafafa', ink: '#0a0a0a', muted: '#6b6b6b', line: '#e5e5e5', accent: '#0a0a0a' }, MIDNIGHT, true),
  look('poster', 'Poster', ['#fff4d6', '#111111', '#e4572e'], { head: DISPLAY, body: ARCHIVO, weight: 400, radius: 0, upper: true },
    { bg: '#fff4d6', paper: '#ffffff', ink: '#111111', muted: '#5c5546', line: '#111111', accent: '#e4572e' },
    { bg: '#0d0d0d', paper: '#171717', ink: '#fff4d6', muted: '#b8ad95', line: '#fff4d6', accent: '#e4572e' }),
  look('swiss', 'Swiss', ['#ffffff', '#111111', '#d0021b'], { head: SCHIBSTED, body: SCHIBSTED, weight: 700, radius: 0, upper: false },
    { bg: '#ffffff', paper: '#ffffff', ink: '#111111', muted: '#666666', line: '#111111', accent: '#d0021b' },
    { bg: '#1c1c1c', paper: '#242424', ink: '#f2f2f2', muted: '#9a9a9a', line: '#e6e6e6', accent: '#d0021b' }),
  look('typewriter', 'Typewriter', ['#f4f1ea', '#2b2b2b', '#8c8577'], { head: COURIER, body: COURIER, weight: 700, radius: 4, upper: false },
    { bg: '#f4f1ea', paper: '#faf8f3', ink: '#2b2b2b', muted: '#77705f', line: '#d8d2c4', accent: '#2b2b2b' },
    { bg: '#141312', paper: '#1c1b19', ink: '#c9c4ba', muted: '#8a857b', line: '#2e2c29', accent: '#c9c4ba' }),
  look('sunset', 'Sunset', ['#fff1ea', '#3a1f1a', '#f08a5d'], { head: DMSERIF, body: WORK, weight: 400, radius: 18, upper: false },
    { bg: '#fff1ea', paper: '#ffffff', ink: '#3a1f1a', muted: '#8a5a4c', line: '#f3d3c4', accent: '#e46a3c' },
    { bg: '#1a110d', paper: '#24170f', ink: '#f6e3d6', muted: '#b8927f', line: '#3a2619', accent: '#e46a3c' }),
];
export const BLOG_THEME_IDS = BLOG_THEMES.map(theme => theme.id);
export const DEFAULT_BLOG_THEME = 'mailcheap';
export function blogTheme(id) { return BLOG_THEMES.find(theme => theme.id === id) || BLOG_THEMES[0]; }

/** Accent swatches offered for a look: only that look's own tones (never a free colour picker). */
export function blogAccents(id) {
  const { t, tone } = blogTheme(id);
  return [...new Set([t.accent, ...tone])].filter(c => c !== t.bg && c !== t.paper);
}
/** The saved accent when it belongs to the look, else the look's own accent. */
export function blogAccent(id, accent) {
  return blogAccents(id).includes(accent) ? accent : blogTheme(id).t.accent;
}
const lum = hex => { const n = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map(i => { const c = parseInt(n.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Readable text colour on top of an accent-filled button. */
export function onAccent(hex) { const l = lum(hex); return (l + 0.05) / 0.05 > 1.05 / (l + 0.05) ? '#0a0a0a' : '#ffffff'; }
export const BLOG_APPEARANCES = ['auto', 'light', 'dark'];
/** One mode's tokens (light | dark) for a look; the saved accent applies to the light face only. */
export function blogTokens(id, mode = 'light', accentChoice = null) {
  const theme = blogTheme(id);
  const set = mode === 'dark' ? theme.dark : theme.light;
  return mode === 'dark' ? set : { ...set, accent: blogAccent(id, accentChoice) };
}
/** CSS custom properties the stylesheet reads, for one mode. */
export function blogVars(id, mode = 'light', accentChoice = null) {
  const t = blogTokens(id, mode, accentChoice), dark = mode === 'dark';
  return `color-scheme:${mode};--uwb-bg:${t.bg};--uwb-paper:${t.paper};--uwb-ink:${t.ink};--uwb-muted:${t.muted};--uwb-line:${t.line};--uwb-accent:${t.accent};--uwb-on:${onAccent(t.accent)};--uwb-chip:${dark ? '#171717' : '#ffffff'};--uwb-ring:${dark ? '#ffffff1f' : '#0000000f'};--uwb-ringh:${dark ? '#ffffff33' : '#00000024'};--uwb-chiptext:${dark ? '#a1a1a1' : '#737373'};--uwb-tbg:${dark ? '#fafafa' : '#0a0a0a'};--uwb-tfg:${dark ? '#0a0a0a' : '#fafafa'};--uwb-err:${dark ? '#fca5a5' : '#b42318'}`;
}

/** Complete stylesheet for the public blog pages in the chosen look and accent. */
export function blogThemeCss(id, accentChoice, appearance = 'light') {
  const { id: look, t } = blogTheme(id);
  // Appearance: light / dark force one token set; auto follows the reader's prefers-color-scheme.
  const root = appearance === 'dark' ? `:root{${blogVars(id, 'dark')}}` : `:root{${blogVars(id, 'light', accentChoice)}}${appearance === 'auto' ? `@media (prefers-color-scheme:dark){:root{${blogVars(id, 'dark')}}}` : ''}`;
  const track = t.track || '-.015em';
  const up = t.upper ? 'text-transform:uppercase;' : '', r = Math.min(t.radius, 10);
  // Drop caps only for the editorial looks that carry them.
  const drop = look === 'broadsheet' || look === 'typewriter';
  return `${root}*{box-sizing:border-box}
body{margin:0;background:var(--uwb-bg);color:var(--uwb-ink);font:17px/1.7 ${t.body};-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit;text-decoration-color:var(--uwb-accent);text-underline-offset:3px}
::selection{background:color-mix(in srgb,var(--uwb-accent) 22%,transparent)}
.uwb-top{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:15px}
.uwb-top a{text-decoration:none}
.uwb-brand{display:inline-flex;align-items:center;gap:10px;font:${t.weight} 17px/1.2 ${t.head};letter-spacing:-.01em;${up}}
.uwb-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 14px;border:0;border-radius:${r}px;background:var(--uwb-accent);color:var(--uwb-on);font:500 14px/1 ${t.body};text-decoration:none;white-space:nowrap;cursor:pointer;transition:opacity .15s,transform .15s}
.uwb-btn:hover{opacity:.88}.uwb-btn:active{transform:scale(.97)}.uwb-btn:disabled{opacity:.5;cursor:default}.uwb-btn svg{width:14px;height:14px}
.uwb-btn.is-ghost{background:transparent;color:var(--uwb-ink);box-shadow:inset 0 0 0 1px var(--uwb-line)}
.uwb-btn.is-ghost:hover{opacity:1;background:var(--uwb-paper)}
.uwb-mark{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border-radius:999px;background:var(--uwb-accent);color:var(--uwb-on);font:600 12px/1 ${t.body};text-transform:uppercase}
h1,h2,h3{font-family:${t.head};font-weight:${t.weight};line-height:1.15;letter-spacing:${track};${up}text-wrap:balance}
/* Home: edge-to-edge hero plane with the brand as the signal, then a quiet list. */
.uwb-hero{margin-top:-76px;padding:148px 0 72px;background:var(--uwb-paper);border-bottom:1px solid var(--uwb-line)}
.uwb-hero__in{max-width:1120px;margin:0 auto;padding:0 24px}
.uwb-hero__kicker{display:inline-flex;align-items:center;gap:8px;margin:0 0 20px;font:500 13px/1 ${t.body};letter-spacing:.08em;text-transform:uppercase;color:var(--uwb-muted)}
.uwb-hero__kicker i{width:6px;height:6px;border-radius:999px;background:var(--uwb-accent)}
.uwb-hero h1{margin:0;font-size:clamp(${48 * (t.hero || 1)}px,${10 * (t.hero || 1)}vw,${112 * (t.hero || 1)}px);line-height:.95;letter-spacing:-.035em}
.uwb-hero p{max-width:560px;margin:24px 0 0;font-size:19px;line-height:1.55;color:var(--uwb-muted)}
.uwb-home{max-width:1120px;margin:0 auto;padding:56px 24px 72px}
.uwb-home__label{margin:0 0 8px;font:500 13px/1 ${t.body};letter-spacing:.08em;text-transform:uppercase;color:var(--uwb-muted)}
.uwb-rows{list-style:none;margin:0;padding:0}
.uwb-rows li{border-bottom:1px solid var(--uwb-line)}
.uwb-rows a{display:grid;grid-template-columns:140px minmax(0,1fr);gap:8px 32px;padding:32px 0;text-decoration:none}
.uwb-rows time{padding-top:6px;font:400 14px/1.4 ${t.body};color:var(--uwb-muted);font-variant-numeric:tabular-nums}
.uwb-rows strong{display:block;font:${t.weight} clamp(22px,2.6vw,28px)/1.2 ${t.head};letter-spacing:-.015em;${up}transition:color .15s}
.uwb-rows span{display:-webkit-box;margin-top:10px;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:16px;line-height:1.6;color:var(--uwb-muted)}
.uwb-rows a:hover strong{text-decoration:underline;text-decoration-color:var(--uwb-accent);text-decoration-thickness:2px;text-underline-offset:5px}
.uwb-empty{padding:40px 0;color:var(--uwb-muted)}
/* Article: 760px measure (owner choice, Nov 12: a little wider, airier spacing, smaller FAQ). */
.uwb-art{max-width:760px;margin:0 auto;padding:48px 24px 40px}
.uwb-art__kicker{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 20px;font-size:14px;color:var(--uwb-muted);font-variant-numeric:tabular-nums}
.uwb-art__kicker i{width:3px;height:3px;border-radius:999px;background:var(--uwb-muted)}
.uwb-art__kicker a{text-decoration:none;color:var(--uwb-ink)}
.uwb-art>h1{margin:0 0 20px;font-size:clamp(34px,5.4vw,52px);line-height:1.08;letter-spacing:-.03em}
.uwb-art__deck{margin:0 0 36px;font-size:20px;line-height:1.55;color:var(--uwb-muted)}
.uwb-body>:first-child{margin-top:0}
.uwb-body p,.uwb-body li{color:var(--uwb-ink)}
.uwb-body p{margin:0 0 28px}
.uwb-art>figure{margin:8px 0 32px}.uwb-art>figure .uwb-cover{margin:0}
${drop ? `.uwb-body>p:first-of-type::first-letter{float:left;margin:6px 10px 0 0;font:${t.weight} 64px/.85 ${t.head};color:var(--uwb-accent)}` : ''}
.uwb-body h2{margin:64px 0 18px;font-size:clamp(24px,3vw,30px)}.uwb-body h3{margin:40px 0 12px;font-size:21px}
.uwb-body h2:last-of-type~h3{margin:28px 0 8px;font-size:17px;line-height:1.4}.uwb-body h2:last-of-type~p{font-size:16px;line-height:1.65;margin-bottom:20px}
.uwb-body :is(ul,ol){margin:0 0 28px;padding-left:22px}.uwb-body li{margin:10px 0}.uwb-body li::marker{color:var(--uwb-muted)}
.uwb-body blockquote{margin:40px 0;padding:0 0 0 24px;border-left:3px solid var(--uwb-accent);font:${t.weight} clamp(21px,2.6vw,26px)/1.4 ${t.head};letter-spacing:-.01em;color:var(--uwb-ink)}
.uwb-body blockquote p{margin:0;color:inherit}
.uwb-body blockquote:has(>p:first-child>strong:first-child){margin:0 0 32px;padding:18px 20px;border-left:0;border-radius:${Math.max(t.radius, 8)}px;background:var(--uwb-paper);box-shadow:0 0 0 1px var(--uwb-line);font:400 17px/1.65 ${t.body};letter-spacing:0}
.uwb-body blockquote:has(>p:first-child>strong:first-child) strong{font-weight:600}
.uwb-body .table-wrap,.uwb-body table{width:100%}
.uwb-body table{border-collapse:collapse;margin:32px 0;font-size:15px;line-height:1.5;font-variant-numeric:tabular-nums}
.uwb-body th{padding:10px 12px;border-bottom:1.5px solid var(--uwb-ink);text-align:left;font-weight:600;white-space:nowrap}
.uwb-body td{padding:12px;border-bottom:1px solid var(--uwb-line);text-align:left;vertical-align:top}
.uwb-body tr:last-child td{border-bottom:0}
@media(max-width:767px){.uwb-body table{display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.uwb-body td{min-width:120px}}
.uwb-body :is(figure,p>img,img){display:block;width:100%;max-width:100%;height:auto;margin:36px 0;border-radius:${t.radius}px}
.uwb-body figure img{margin:0}.uwb-body figcaption{margin-top:10px;font-size:14px;color:var(--uwb-muted);text-align:center}
.uwb-body hr{margin:44px 0;border:0;border-top:1px solid var(--uwb-line)}
.uwb-body :is(pre,code){font-family:${MONO};font-size:14px}.uwb-body code{padding:2px 5px;border-radius:5px;background:var(--uwb-paper)}
.uwb-body pre{margin:28px 0;padding:16px;overflow:auto;border:1px solid var(--uwb-line);border-radius:${r}px;background:var(--uwb-paper)}.uwb-body pre code{padding:0;background:none}
.uwb-body a{text-decoration:underline;text-decoration-color:var(--uwb-accent);text-decoration-thickness:1.5px}
/* After the body: share, subscribe, end CTA. */
.uwb-after{max-width:760px;margin:0 auto;padding:0 24px 24px;display:grid;gap:32px}
.uwb-share{display:flex;align-items:center;gap:4px;padding-top:24px;border-top:1px solid var(--uwb-line)}
.uwb-share>span{margin-right:8px;font-size:14px;color:var(--uwb-muted)}
.uwb-share a{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:8px;color:var(--uwb-muted);text-decoration:none;transition:background .15s,color .15s}
.uwb-share a:hover{background:var(--uwb-paper);color:var(--uwb-ink)}.uwb-share svg{width:16px;height:16px}
.uwb-sub{padding:28px;border-radius:${Math.max(t.radius, 8)}px;background:var(--uwb-paper);box-shadow:0 0 0 1px var(--uwb-line)}
.uwb-sub h2{margin:0 0 6px;font-size:22px}.uwb-sub p{margin:0 0 18px;color:var(--uwb-muted);font-size:15px;line-height:1.55}
.uwb-sub form{display:flex;gap:8px}.uwb-sub input{flex:1;min-width:0;height:40px;padding:0 12px;border:1px solid var(--uwb-line);border-radius:${r}px;background:var(--uwb-bg);color:var(--uwb-ink);font:15px ${t.body};outline:none;transition:border-color .15s,box-shadow .15s}
.uwb-sub input:focus{border-color:var(--uwb-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--uwb-accent) 16%,transparent)}.uwb-sub .uwb-btn{height:40px}
.uwb-sub small{display:block;margin-top:12px;font-size:13px;color:var(--uwb-muted)}.uwb-sub small[data-state=ok]{color:var(--uwb-ink)}.uwb-sub small[data-state=error]{color:var(--uwb-err)}
.uwb-cta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding:24px 0;border-top:1px solid var(--uwb-line)}
.uwb-cta strong{display:flex;align-items:center;gap:10px;font:${t.weight} 18px/1.3 ${t.head};${up}}
.uwb-more{max-width:760px;margin:0 auto;padding:16px 24px 48px}.uwb-more h2{margin:0 0 4px;font:500 13px/1 ${t.body};letter-spacing:.08em;text-transform:uppercase;color:var(--uwb-muted)}
.uwb-more .uwb-rows a{grid-template-columns:110px minmax(0,1fr);padding:24px 0}.uwb-more .uwb-rows strong{font-size:20px}
/* Footer. */
.uwb-foot{max-width:1120px;margin:24px auto 0;padding:24px 24px 40px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid var(--uwb-line);color:var(--uwb-muted);font-size:14px}
.uwb-foot a{color:var(--uwb-muted);text-decoration:none;transition:color .15s}.uwb-foot a:hover{color:var(--uwb-ink)}
.uwb-foot__brand{display:inline-flex;align-items:center;gap:10px}
.uwb-foot__right{display:inline-flex;flex-wrap:wrap;align-items:center;gap:16px}
.uwb-foot__rss{display:inline-flex;align-items:center;gap:6px}.uwb-foot__rss svg{width:14px;height:14px}
.uwb-foot__llms{font-size:12px;opacity:.8}
/* Published with UseWok: the mark always sits on a white 20px disc; hover swaps it for an arrow. */
.uwb-chip{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px 0 4px;border-radius:999px;background:var(--uwb-chip);box-shadow:0 0 0 1px var(--uwb-ring);font-size:14px;line-height:1;transition:box-shadow .15s}
.uwb-foot .uwb-chip{color:var(--uwb-muted)}
.uwb-chip:hover{box-shadow:0 0 0 1px var(--uwb-ringh)}
.uwb-chip__mark{position:relative;display:grid;place-items:center;flex:none;width:20px;height:20px;overflow:hidden;border-radius:999px;background:#ffffff;outline:1px solid #e5e5e5;outline-offset:-1px;color:#0a0a0a}
.uwb-chip__logo{display:block;width:14px;height:14px;object-fit:contain;transition:opacity .15s}
.uwb-chip__arrow{position:absolute;inset:0;margin:auto;width:12px;height:12px;opacity:0;transition:opacity .15s}
.uwb-chip:hover .uwb-chip__logo{opacity:0}.uwb-chip:hover .uwb-chip__arrow{opacity:1}
.uwb-chip__text{color:var(--uwb-chiptext)}.uwb-chip__text b{font-weight:500;color:var(--uwb-ink)}
/* Status toast for subscribe success/failure. */
.uwb-toast{position:fixed;left:50%;bottom:24px;z-index:10;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);padding:12px 16px;border-radius:12px;background:var(--uwb-tbg);color:var(--uwb-tfg);font:500 14px/1.4 ${t.body};box-shadow:0 10px 30px -10px #00000059;opacity:0;transform:translate(-50%,12px);pointer-events:none;transition:opacity .25s cubic-bezier(.22,1,.36,1),transform .25s cubic-bezier(.22,1,.36,1)}
.uwb-toast[data-open]{opacity:1;transform:translate(-50%,0)}
.uwb-toast i{flex:none;width:8px;height:8px;border-radius:999px;background:#22c55e}.uwb-toast[data-tone=error] i{background:#ef4444}
/* Unsubscribe page. */
.uwb-solo{max-width:520px;margin:0 auto;padding:96px 24px 120px;text-align:center}
.uwb-solo h1{margin:0 0 12px;font-size:clamp(30px,5vw,40px)}.uwb-solo p{margin:0 0 28px;color:var(--uwb-muted)}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media(max-width:640px){.uwb-hero{padding:120px 0 48px}.uwb-hero__in{padding:0 20px}.uwb-home{padding:32px 20px 56px}.uwb-rows a,.uwb-more .uwb-rows a{grid-template-columns:1fr;padding:24px 0}.uwb-rows time{padding:0}.uwb-sub form{flex-direction:column}.uwb-sub input{flex:none}.uwb-foot{flex-direction:column;align-items:flex-start}.uwb-top{padding:16px 20px}.uwb-art{padding:32px 20px}.uwb-after,.uwb-more{padding-left:20px;padding-right:20px}}`;
}

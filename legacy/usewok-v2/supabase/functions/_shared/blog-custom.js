// Hosted blog customisation (Settings → Design → Customize). The theme source in blog-themes.js stays untouched:
// these saved values only add override rules after it, in the public renderer and in the in-app previews alike.
import { BLOG_APPEARANCES, BLOG_THEMES, blogAccent, blogTheme, onAccent } from './blog-themes.js';

/** Additive rules the renderer always appends (logo, row images, tags, subscribe band). */
export const BLOG_EXTRA_CSS = '.uwb-logo{display:block;flex:none;height:32px;width:auto;max-width:160px;object-fit:contain}.uwb-foot__brand .uwb-logo{height:24px}.uwb-cta .uwb-logo{height:32px}.uwb-rowbody{display:flex;align-items:flex-start;gap:24px}.uwb-rowtext{min-width:0;flex:1}.uwb-rowimg{display:block;flex:none;width:144px;height:96px;object-fit:cover;border-radius:6px}@media(max-width:640px){.uwb-rowbody{flex-direction:column;gap:14px}.uwb-rowimg{order:-1;width:100%;height:auto;aspect-ratio:16/9;max-height:160px}}.uwb-cover{display:block;width:100%;aspect-ratio:16/9;max-height:420px;object-fit:cover;border-radius:8px;margin:24px 0}.uwb-made{display:inline-flex;height:32px;align-items:center;gap:8px;padding:0 12px 0 4px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px #0000000f;font-size:14px;line-height:20px;text-decoration:none}.uwb-made img{display:block;width:14px;height:14px;margin-left:5px;object-fit:contain}.uwb-made>span{color:#737373}.uwb-made>span>span{font-weight:500;color:#0a0a0a}.uwb-tags{display:flex;flex-wrap:wrap;gap:8px;margin:32px 0 0}.uwb-tags a{display:inline-flex;height:28px;align-items:center;padding:0 10px;border-radius:999px;border:1px solid currentColor;opacity:.75;font-size:13px;text-decoration:none;color:inherit}.uwb-tags a:hover{opacity:1}.uwb-tagbar{margin:0 0 8px;font-size:14px;opacity:.8}.uwb-tagbar a{margin-left:8px;color:inherit}.uwb-sub__done{margin:0;padding:12px 16px;border-radius:8px;background:rgba(127,127,127,.12);font-size:14px;line-height:20px}';

/** The font stacks the looks already use (Geist, Newsreader, Geist Mono, Archivo Black). */
const label = (stack) => stack.split(',')[0].replace(/'/g, '').trim();
export const BLOG_FONTS = [...new Set(BLOG_THEMES.flatMap((x) => [x.t.head, x.t.body]))].map((stack) => ({ id: label(stack).toLowerCase().replace(/\s+/g, '-'), label: label(stack), stack }));
const fontOf = (stack) => BLOG_FONTS.find((f) => f.stack === stack)?.id || BLOG_FONTS[0].id;

export const BLOG_CORNERS = [{ id: 'none', label: 'None', px: 0 }, { id: 'small', label: 'Small', px: 4 }, { id: 'medium', label: 'Medium', px: 10 }, { id: 'round', label: 'Round', px: 18 }];
export const BLOG_SHADOWS = [{ id: 'none', label: 'None' }, { id: 'soft', label: 'Soft' }, { id: 'lifted', label: 'Lifted' }, { id: 'hard', label: 'Hard' }];
export const BLOG_SPACING = [{ id: 'compact', label: 'Compact' }, { id: 'normal', label: 'Normal' }, { id: 'roomy', label: 'Roomy' }];
export const BLOG_ALIGN = [{ id: 'left', label: 'Left' }, { id: 'center', label: 'Center' }];
const ids = (list) => list.map((x) => x.id);
const nearestCorner = (px) => BLOG_CORNERS.reduce((a, b) => (Math.abs(b.px - px) < Math.abs(a.px - px) ? b : a)).id;
const HEX = /^#[0-9a-f]{6}$/i;

/** What the look shows when nothing is customised. Dark colours start from the look's own dark face. */
export function blogCustomDefaults(themeId, accent = null) {
  const { id, t, dark } = blogTheme(themeId);
  return {
    theme: id,
    appearance: 'light',
    light: { page: t.bg, text: t.ink, accent: blogAccent(id, accent) },
    dark: null,
    darkDefault: { page: dark.bg, text: dark.ink, accent: dark.accent },
    head: fontOf(t.head), body: fontOf(t.body),
    corners: nearestCorner(t.radius), shadow: 'none', spacing: 'normal', align: 'left',
  };
}

const palette = (p) => (p && HEX.test(p.page) && HEX.test(p.text) && HEX.test(p.accent) ? { page: p.page.toLowerCase(), text: p.text.toLowerCase(), accent: p.accent.toLowerCase() } : null);

/** Saved customisation for this look, or null (unknown fields dropped, other looks ignored). */
export function normalizeBlogCustom(raw, themeId) {
  if (!raw || typeof raw !== 'object' || raw.theme !== blogTheme(themeId).id) return null;
  const pick = (v, list, fallback) => (ids(list).includes(v) ? v : fallback);
  const d = blogCustomDefaults(themeId);
  return {
    theme: d.theme,
    appearance: BLOG_APPEARANCES.includes(raw.appearance) ? raw.appearance : null,
    light: palette(raw.light),
    dark: palette(raw.dark),
    head: pick(raw.head, BLOG_FONTS, null), body: pick(raw.body, BLOG_FONTS, null),
    corners: pick(raw.corners, BLOG_CORNERS, null), shadow: pick(raw.shadow, BLOG_SHADOWS, null),
    spacing: pick(raw.spacing, BLOG_SPACING, null), align: pick(raw.align, BLOG_ALIGN, null),
  };
}

/** A palette only rewrites the stylesheet's colour variables, so every rule follows it. */
function paletteCss(p, base) {
  let v = '';
  if (p.page !== base.page || p.text !== base.text) v += `--uwb-bg:${p.page};--uwb-ink:${p.text};--uwb-muted:color-mix(in srgb,${p.text} 62%,${p.page});--uwb-line:color-mix(in srgb,${p.text} 14%,${p.page});--uwb-paper:color-mix(in srgb,${p.text} 4%,${p.page});`;
  if (p.accent !== base.accent) v += `--uwb-accent:${p.accent};--uwb-on:${onAccent(p.accent)};`;
  return v ? `:root{${v}}` : '';
}

/** Saved Appearance (auto | light | dark). Older saves without a choice: auto when they carry a dark palette, else light. */
export function blogAppearance(raw, themeId) {
  const c = normalizeBlogCustom(raw, themeId);
  return c?.appearance || (c?.dark ? 'auto' : blogTheme(themeId).darkFirst ? 'dark' : 'light');
}

const SHADOW = { soft: '0 1px 2px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.05)', lifted: '0 2px 4px rgba(0,0,0,.06),0 14px 28px -10px rgba(0,0,0,.22)', hard: '4px 4px 0 currentColor' };
const SPACE = { compact: '.uwb-rows a{padding:20px 0}.uwb-hero{padding:120px 0 48px}.uwb-home{padding:40px 24px 56px}.uwb-body p{margin-bottom:16px}', roomy: '.uwb-rows a{padding:44px 0}.uwb-hero{padding:184px 0 104px}.uwb-home{padding:80px 24px 104px}.uwb-body p{margin-bottom:28px}' };
const CENTER = '.uwb-hero__in{text-align:center}.uwb-hero p{margin-left:auto;margin-right:auto}.uwb-hero__kicker,.uwb-art__kicker{justify-content:center}.uwb-art>h1,.uwb-art__deck{text-align:center}';

/** The saved custom palettes as plain :root rules for each mode (empty when they match the look), for the reader theme switch. */
export function blogCustomPalettes(raw, themeId, accent = null) {
  const c = normalizeBlogCustom(raw, themeId);
  if (!c) return { light: '', dark: '' };
  const d = blogCustomDefaults(themeId, accent);
  return { light: c.light ? paletteCss(c.light, d.light) : '', dark: c.dark ? paletteCss(c.dark, d.darkDefault) : '' };
}

/**
 * Override rules for a saved customisation (empty string when nothing differs from the look).
 * `scheme` forces one palette for previews ('light' | 'dark'); otherwise the saved Appearance decides (auto = reader's colour scheme).
 */
export function blogCustomCss(raw, themeId, accent = null, scheme = null) {
  const c = normalizeBlogCustom(raw, themeId);
  if (!c) return '';
  const d = blogCustomDefaults(themeId, accent);
  let css = '';
  const mode = scheme || blogAppearance(raw, themeId);
  if (mode === 'dark') { if (c.dark) css += paletteCss(c.dark, d.darkDefault); }
  else {
    if (c.light) css += paletteCss(c.light, d.light);
    if (mode === 'auto' && c.dark) { const dv = paletteCss(c.dark, d.darkDefault); if (dv) css += `@media (prefers-color-scheme:dark){${dv}}`; }
  }
  const font = (id) => BLOG_FONTS.find((f) => f.id === id)?.stack;
  if (c.head && c.head !== d.head) css += `h1,h2,h3,.uwb-brand,.uwb-rows strong,.uwb-cta strong,.uwb-body blockquote,.uwb-body>p:first-of-type::first-letter{font-family:${font(c.head)}}.uwb-body blockquote:has(>p:first-child>strong:first-child){font-family:${font(c.body || d.body)}}`;
  if (c.body && c.body !== d.body) css += `body,.uwb-btn,.uwb-mark,.uwb-hero__kicker,.uwb-home__label,.uwb-rows time,.uwb-sub input,.uwb-more h2,.uwb-body blockquote:has(>p:first-child>strong:first-child){font-family:${font(c.body)}}`;
  if (c.corners && c.corners !== d.corners) {
    const px = BLOG_CORNERS.find((x) => x.id === c.corners).px;
    css += `.uwb-btn,.uwb-sub input,.uwb-body pre{border-radius:${Math.min(px, 10)}px}.uwb-sub,.uwb-body :is(figure,p>img,img),.uwb-rowimg{border-radius:${px}px}`;
  }
  if (c.shadow && c.shadow !== 'none') css += `.uwb-sub{box-shadow:0 0 0 1px var(--uwb-line),${SHADOW[c.shadow]}}.uwb-rowimg,.uwb-body :is(figure,p>img,img){box-shadow:${SHADOW[c.shadow]}}`;
  if (c.spacing && SPACE[c.spacing]) css += SPACE[c.spacing];
  if (c.align === 'center') css += CENTER;
  return css;
}

/** Home grid (featured first article + large image cards), circled share logos and the article chapter rail. */
export const BLOG_LAYOUT_CSS = '.uwb-rows.is-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:56px 32px;margin-top:24px}.uwb-rows.is-grid li{border:0}.uwb-rows.is-grid a{display:flex;flex-direction:column;gap:18px;padding:0!important}.uwb-cardmedia{display:block;overflow:hidden;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,currentColor 8%,transparent)}.uwb-cardmedia img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;transition:transform .5s cubic-bezier(.2,.8,.2,1)}.uwb-rows.is-grid a:hover .uwb-cardmedia img{transform:scale(1.03)}.uwb-cardmedia.is-empty{display:grid;place-items:center;aspect-ratio:16/10;font-size:48px;font-weight:600;color:color-mix(in srgb,currentColor 35%,transparent)}.uwb-rows.is-grid time{padding:0;display:block;margin-bottom:8px}.uwb-rows.is-grid strong{font-size:clamp(20px,1.7vw,24px);line-height:1.25}.uwb-rows.is-grid li.is-feat{grid-column:1/-1}.uwb-rows.is-grid li.is-feat a{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:48px;align-items:center}.uwb-rows.is-grid li.is-feat strong{font-size:clamp(28px,3.4vw,44px);line-height:1.1}.uwb-rows.is-grid li.is-feat span{-webkit-line-clamp:3;font-size:18px}@media(max-width:960px){.uwb-rows.is-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:44px 24px}.uwb-rows.is-grid li.is-feat a{grid-template-columns:1fr;gap:20px}}@media(max-width:640px){.uwb-rows.is-grid{grid-template-columns:1fr;gap:40px}}'
  + '.uwb-share{gap:8px}.uwb-share a{border-radius:999px;box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 24%,transparent)}'
  + '.uwb-chap{position:fixed;right:32px;top:50%;z-index:20;width:56px;transform:translateY(-50%)}.uwb-chap__list{display:flex;flex-direction:column}.uwb-chap button{display:flex;align-items:center;justify-content:flex-end;width:100%;height:10px;padding:0;border:0;border-radius:3px;background:none;color:inherit;cursor:pointer}.uwb-chap button:focus-visible{outline:2px solid currentColor;outline-offset:2px}.uwb-chap i{display:block;width:14px;height:2px;border-radius:999px;background:currentColor;opacity:.22}.uwb-chap__card{position:absolute;right:76px;top:0;width:260px;padding:14px 16px;border-radius:16px;box-shadow:0 0 0 1px color-mix(in srgb,currentColor 12%,transparent),0 2px 6px -2px rgba(0,0,0,.08),0 16px 36px -12px rgba(0,0,0,.22);pointer-events:none;opacity:0;transform-origin:right center}.uwb-chap__card small{display:block;margin-bottom:4px;font-size:12px;font-weight:500;font-variant-numeric:tabular-nums;opacity:.6}.uwb-chap__card b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600;line-height:1.35;letter-spacing:-.01em}.uwb-chap__card p{display:-webkit-box;margin:4px 0 0;overflow:hidden;-webkit-line-clamp:3;-webkit-box-orient:vertical;font-size:14px;line-height:1.55;opacity:.7}@media(max-width:1199px){.uwb-chap{display:none}}';

/** Chapter rail for article pages: one tick per heading, magnified around the pointer, card shows the heading; no network, no cost. */
export const CHAPTER_JS = "(function(){var body=document.querySelector('.uwb-body');if(!body)return;var hs=[].slice.call(body.querySelectorAll('h2,h3')).filter(function(h){return h.textContent.trim();});var n=hs.length;if(n<2)return;"
  + "var ROW=10,REST=14,PEAK=56,RAD=4,ticks=[],cur=-1,p=0,tp=0,s=0,ts=0,active=-1,focused=null,hover=false,raf=0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;"
  + "var nav=document.createElement('nav');nav.className='uwb-chap';nav.setAttribute('aria-label','Chapters');var list=document.createElement('div');list.className='uwb-chap__list';list.setAttribute('role','listbox');list.setAttribute('aria-label','Chapters');var card=document.createElement('div');card.className='uwb-chap__card';card.setAttribute('aria-hidden','true');card.innerHTML='<small></small><b></b><p></p>';"
  + "var bg=getComputedStyle(document.body).backgroundColor;card.style.background=bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent'?bg:'#fff';"
  + "hs.forEach(function(h,i){if(!h.id)h.id='section-'+(i+1);var b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.setAttribute('aria-label',h.textContent.trim());b.tabIndex=i?-1:0;var t=document.createElement('i');b.appendChild(t);ticks.push(t);b.addEventListener('click',function(){scrollTo({top:h.getBoundingClientRect().top+scrollY-90,behavior:reduce?'auto':'smooth'});});b.addEventListener('focus',function(){focused=i;engage(i,i);});list.appendChild(b);});"
  + "nav.appendChild(list);nav.appendChild(card);document.body.appendChild(nav);"
  + "function pad(x){return (x<10?'0':'')+x;}function desc(h){var e=h.nextElementSibling;while(e){if(/^H[1-6]$/.test(e.tagName))return '';if(/^(P|UL|OL|BLOCKQUOTE)$/.test(e.tagName))return e.textContent.trim().slice(0,200);e=e.nextElementSibling;}return '';}"
  + "function bump(d){return d>=RAD?0:.5*(1+Math.cos(Math.PI*d/RAD));}"
  + "function setActive(i){if(i===active)return;active=i;var h=hs[i];card.querySelector('small').textContent=pad(i+1)+' / '+pad(n);card.querySelector('b').textContent=h.textContent.trim();var d=desc(h),pe=card.querySelector('p');pe.textContent=d;pe.style.display=d?'':'none';}"
  + "function frame(){raf=0;if(reduce){p=tp;s=ts;}else{p+=(tp-p)*.35;s+=(ts-s)*.18;}for(var i=0;i<n;i++){var r=s*bump(Math.abs(i-p)),base=i===cur?.6:.22;ticks[i].style.width=(REST+r*(PEAK-REST))+'px';ticks[i].style.opacity=String(base+r*(1-base));ticks[i].style.transform='scaleY('+(1+r*.4)+')';}var half=card.offsetHeight/2,total=n*ROW,c=Math.min(Math.max((p+.5)*ROW,half),Math.max(half,total-half));card.style.top=(c-half)+'px';card.style.opacity=String(s);card.style.transform='translateX('+((1-s)*6)+'px) scale('+(.97+.03*s)+')';if(Math.abs(tp-p)>.002||Math.abs(ts-s)>.002)kick();}"
  + "function kick(){if(!raf)raf=requestAnimationFrame(frame);}function engage(row,i){tp=row;ts=1;setActive(Math.max(0,Math.min(n-1,i)));kick();}"
  + "list.addEventListener('pointermove',function(e){var r=list.getBoundingClientRect(),row=(e.clientY-r.top)/ROW-.5;hover=true;engage(Math.max(-.5,Math.min(n-.5,row)),Math.round(row));});"
  + "list.addEventListener('pointerleave',function(){hover=false;if(focused!=null)tp=focused;else ts=0;kick();});"
  + "list.addEventListener('focusout',function(e){if(!list.contains(e.relatedTarget)){focused=null;if(!hover){ts=0;kick();}}});"
  + "list.addEventListener('keydown',function(e){var k=e.key,i=focused==null?Math.max(active,0):focused;if(k==='ArrowDown'||k==='ArrowRight')i=Math.min(n-1,i+1);else if(k==='ArrowUp'||k==='ArrowLeft')i=Math.max(0,i-1);else if(k==='Home')i=0;else if(k==='End')i=n-1;else return;e.preventDefault();list.children[i].focus();});"
  + "function onScroll(){var c=0;for(var i=0;i<n;i++){if(hs[i].getBoundingClientRect().top<=120)c=i;}if(c!==cur){cur=c;[].forEach.call(list.children,function(b,j){b.tabIndex=j===c?0:-1;b.setAttribute('aria-selected',j===c?'true':'false');});kick();}}"
  + "addEventListener('scroll',onScroll,{passive:true});onScroll();frame();})();";

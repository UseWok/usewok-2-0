// Reader theme switch in every hosted blog footer: the same Light / Dark / System menu as the UseWok landing footer.
// The owner's saved Appearance stays the default; a reader's choice is kept on that blog only (localStorage).
import { blogVars } from './blog-themes.js';
import { blogCustomPalettes } from './blog-custom.js';

const svg = (d) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SUN = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>');
const MOON = svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>');
const MONITOR = svg('<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>');
const CHECK = svg('<path d="M20 6 9 17l-5-5"/>');

/** Forced palettes for a reader's choice; attribute selectors outrank the owner default and its auto media query. */
export function blogSchemeCss(raw, themeId, accent = null) {
  const p = blogCustomPalettes(raw, themeId, accent);
  const scope = (css, mode) => css.replace(/:root\{/g, `:root[data-uwb-scheme=${mode}]{`);
  return `:root[data-uwb-scheme=light]{${blogVars(themeId, 'light', accent)}}${scope(p.light, 'light')}:root[data-uwb-scheme=dark]{${blogVars(themeId, 'dark')}}${scope(p.dark, 'dark')}${BLOG_THEME_CSS}`;
}

export const BLOG_THEME_CSS = '.uwb-theme{position:relative;display:inline-flex}.uwb-theme__btn{display:inline-grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--uwb-ink);cursor:pointer;transition:background-color .15s}.uwb-theme__btn:hover,.uwb-theme__btn[aria-expanded=true]{background:color-mix(in srgb,var(--uwb-ink) 7%,transparent)}.uwb-theme__btn:focus-visible,.uwb-theme__menu button:focus-visible{outline:2px solid var(--uwb-ink);outline-offset:2px}.uwb-theme__btn .is-moon,:root[data-uwb-scheme=dark] .uwb-theme__btn .is-sun{display:none}:root[data-uwb-scheme=dark] .uwb-theme__btn .is-moon{display:inline}.uwb-theme__menu{position:absolute;right:0;bottom:calc(100% + 6px);z-index:20;width:144px;padding:4px;border-radius:8px;border:1px solid var(--uwb-line);background:var(--uwb-bg);color:var(--uwb-ink);box-shadow:0 4px 16px -4px rgb(0 0 0/.12),0 1px 3px rgb(0 0 0/.05);transform-origin:bottom right;animation:uwb-pop .12s ease-out}.uwb-theme__menu[hidden]{display:none}.uwb-theme__menu button{display:flex;align-items:center;gap:8px;width:100%;height:28px;padding:4px 7px;border:0;border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:14px;text-align:left;cursor:pointer}.uwb-theme__menu button:hover,.uwb-theme__menu button:focus{background:color-mix(in srgb,var(--uwb-ink) 7%,transparent);outline:none}.uwb-theme__menu button span{flex:1}.uwb-theme__menu .is-check{visibility:hidden}.uwb-theme__menu [aria-checked=true] .is-check{visibility:visible}@keyframes uwb-pop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.uwb-theme__menu{animation:none}}';

/** Footer control (placed before the website link). */
export function blogThemeSwitch() {
  const item = (v, label, icon) => `<button type="button" role="menuitemradio" aria-checked="false" data-v="${v}">${icon}<span>${label}</span><i class="is-check">${CHECK}</i></button>`;
  return `<div class="uwb-theme"><button type="button" class="uwb-theme__btn" aria-label="Theme" aria-haspopup="menu" aria-expanded="false"><i class="is-sun">${SUN}</i><i class="is-moon">${MOON}</i></button><div class="uwb-theme__menu" role="menu" aria-label="Theme" hidden>${item('light', 'Light', SUN)}${item('dark', 'Dark', MOON)}${item('system', 'System', MONITOR)}</div></div>`;
}

/** Runs in <head> before paint: applies the reader's saved choice (or the owner's default) without a flash. */
export const BLOG_THEME_HEAD_JS = `(function(){var r=document.documentElement,d=r.getAttribute('data-uwb-default')||'light',p=null;try{p=localStorage.getItem('uwb-scheme')}catch(e){}var c=p==='light'||p==='dark'||p==='system'?p:(d==='auto'?'system':d);r.setAttribute('data-uwb-choice',c);r.setAttribute('data-uwb-scheme',c==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):c)})();`;

/** Menu behaviour: click/Escape/outside click, arrow keys, live System updates. */
export const BLOG_THEME_JS = `(function(){var r=document.documentElement,w=document.querySelector('.uwb-theme');if(!w)return;var b=w.querySelector('.uwb-theme__btn'),m=w.querySelector('.uwb-theme__menu'),items=[].slice.call(m.querySelectorAll('[data-v]')),mq=matchMedia('(prefers-color-scheme: dark)');function paint(){var c=r.getAttribute('data-uwb-choice')||'light';r.setAttribute('data-uwb-scheme',c==='system'?(mq.matches?'dark':'light'):c);items.forEach(function(i){i.setAttribute('aria-checked',String(i.dataset.v===c))})}function open(v){m.hidden=!v;b.setAttribute('aria-expanded',String(v));if(v){var on=items.filter(function(i){return i.getAttribute('aria-checked')==='true'})[0]||items[0];on.focus()}}paint();b.addEventListener('click',function(e){e.stopPropagation();open(m.hidden)});items.forEach(function(i,k){i.addEventListener('click',function(){r.setAttribute('data-uwb-choice',i.dataset.v);try{localStorage.setItem('uwb-scheme',i.dataset.v)}catch(e){}paint()});i.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(k+(e.key==='ArrowDown'?1:items.length-1))%items.length].focus()}})});document.addEventListener('click',function(e){if(!w.contains(e.target))open(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){open(false);b.focus()}});(mq.addEventListener?mq.addEventListener('change',paint):mq.addListener(paint))})();`;

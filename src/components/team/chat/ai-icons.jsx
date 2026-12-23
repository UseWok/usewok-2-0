// The workspace AI chat's own icons (public/tt-ai.js), unchanged, as SVG strings.
const S = (p, w) => `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="${w || 1.5}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

export const AI_ICON = {
  spark: S('<path d="M8 2.75l1.2 3.3a1.5 1.5 0 0 0 .9.9l3.3 1.2-3.3 1.2a1.5 1.5 0 0 0-.9.9L8 13.55l-1.2-3.3a1.5 1.5 0 0 0-.9-.9l-3.3-1.2 3.3-1.2a1.5 1.5 0 0 0 .9-.9z"/><path d="M14 11.75v3.5M12.25 13.5h3.5"/>'),
  pen: S('<path d="M15.25 9.5v3.75a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8.5a2 2 0 0 1 2-2H8.5"/><path d="M13.6 2.4a1.41 1.41 0 0 1 2 2L9.75 10.25 7 11l.75-2.75z"/>'),
  copy: S('<rect x="6.25" y="6.25" width="9" height="9" rx="2"/><path d="M11.75 6.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V10c0 .97.78 1.75 1.75 1.75h1.75"/>'),
  check: S('<path d="M3.75 9.5l3.25 3.25 7.25-7.5"/>', 1.75),
  regen: S('<path d="M15.25 9a6.25 6.25 0 1 1-1.83-4.42"/><path d="M15.25 2.75v3.5h-3.5"/>'),
  up: S('<path d="M9 14.5V3.75M4.5 8.25L9 3.75l4.5 4.5"/>', 1.75),
  stop: S('<rect x="5" y="5" width="8" height="8" rx="1.75" fill="currentColor" stroke="none"/>'),
  mic: S('<rect x="6.75" y="2.25" width="4.5" height="8.5" rx="2.25"/><path d="M4 8.5a5 5 0 0 0 10 0M9 13.5v2.25"/>'),
  chev: S('<path d="M5 7l4 4 4-4"/>'),
  globe: S('<circle cx="9" cy="9" r="6.75"/><path d="M2.25 9h13.5M9 2.25c1.8 1.85 2.7 4.1 2.7 6.75S10.8 13.9 9 15.75C7.2 13.9 6.3 11.65 6.3 9S7.2 4.1 9 2.25z"/>'),
  doc: S('<path d="M10.25 2.25H5.5A1.5 1.5 0 0 0 4 3.75v10.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M10.25 2.25V6H14M6.75 9.75h4.5M6.75 12.25h3"/>'),
  chart: S('<path d="M2.75 15.25h12.5M5 12.5V9M9 12.5V5M13 12.5V7.5"/>'),
  list: S('<path d="M7.75 4.75h7.5M7.75 9h7.5M7.75 13.25h7.5"/><path d="M2.75 4.75l.9.9 1.6-1.65M2.75 9l.9.9 1.6-1.65M2.75 13.25l.9.9 1.6-1.65"/>'),
  flow: S('<rect x="2.75" y="2.75" width="4.5" height="4.5" rx="1.25"/><rect x="10.75" y="10.75" width="4.5" height="4.5" rx="1.25"/><path d="M7.25 5h3a2.5 2.5 0 0 1 2.5 2.5v3.25"/>'),
  bolt: S('<path d="M9.75 2.25L4 10h4.5l-1 5.75L13.25 8h-4.5z"/>'),
};

/** One icon, laid out as if the SVG itself were in place. */
export function AiIcon({ name }) {
  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: AI_ICON[name] || AI_ICON.spark }} />;
}
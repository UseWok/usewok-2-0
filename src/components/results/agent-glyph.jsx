import { useId } from "react";

// The agents' own marks, as drawn on Home (public/tt-df-icons.js): a solid silhouette with its face cut out by a mask.
const rot = (i) => ` transform="rotate(${i * 45} 12 12)"`;
const teeth = Array.from({ length: 8 }, (_, i) => `<rect x="10.3" y="1.4" width="3.4" height="4.4" rx="1.1"${rot(i)}/>`).join("");
const eyes = (x, y) => `<circle cx="${x + 3.2}" cy="${y + 5}" r="1.15"/><circle cx="${x + 6.3}" cy="${y + 5}" r="1.15"/>`;
const M = {
  squad: { b: '<rect x="2" y="2" width="9.5" height="9.5" rx="3.2"/><rect x="12.5" y="2" width="9.5" height="9.5" rx="3.2"/><rect x="2" y="12.5" width="9.5" height="9.5" rx="3.2"/><rect x="12.5" y="12.5" width="9.5" height="9.5" rx="3.2"/>',
    h: eyes(2, 2) + eyes(12.5, 2) + eyes(2, 12.5) + eyes(12.5, 12.5) },
  research: { b: '<rect x="11" y="2.4" width="2" height="4.4" rx="1"/><circle cx="12" cy="2.6" r="2"/><circle cx="12" cy="14.6" r="8.4"/>',
    h: '<circle cx="12" cy="14.6" r="4.7"/><circle cx="12" cy="14.6" r="2.2" fill="#fff"/>' },
  strategy: { b: '<path d="M5.6 2.6h12.8a2.6 2.6 0 0 1 2.6 2.6v6.3c0 4.9-3.6 8.7-9 10.4-5.4-1.7-9-5.5-9-10.4V5.2a2.6 2.6 0 0 1 2.6-2.6z"/>',
    h: '<rect x="6.4" y="8.8" width="4.2" height="2.3" rx="1.15"/><rect x="13.4" y="8.8" width="4.2" height="2.3" rx="1.15"/><path d="M9.6 15h4.8" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round"/>' },
  writer: { b: '<rect x="2.6" y="7" width="12.9" height="14.6" rx="4.3"/>',
    h: '<circle cx="6.9" cy="12.8" r="1.35"/><circle cx="11.2" cy="12.8" r="1.35"/><rect x="6.2" y="16.3" width="5.8" height="1.8" rx=".9"/>',
    x: '<g transform="rotate(22 19.6 8.6)"><rect x="17.8" y="1.4" width="3.6" height="10.6" rx="1.3"/><path d="M17.8 13.1h3.6l-1.8 3.3z"/></g>' },
  promoter: { b: '<circle cx="8.8" cy="12.5" r="7"/><path d="M14.3 9.3l5.2-3.1c.7-.4 1.5.1 1.5.9v10.8c0 .8-.8 1.3-1.5.9l-5.2-3.1z"/>',
    h: '<circle cx="6.7" cy="11.7" r="1.25"/><circle cx="10.7" cy="11.7" r="1.25"/><path d="M6.6 15.1q2.2 1.6 4.4 0" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/><circle cx="8.8" cy="12.5" r="7.9" fill="none" stroke="#000" stroke-width="1.5"/>',
    x: '<path d="M22.4 9.5c.9 1.8.9 4.2 0 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' },
  techseo: { b: `<circle cx="12" cy="12" r="7.7"/>${teeth}`, h: '<rect x="6.8" y="10" width="10.4" height="4" rx="2"/><circle cx="12" cy="12" r="1.25" fill="#fff"/>' },
  visibility: { b: '<path d="M1.4 12C4.5 6.5 8.1 4.3 12 4.3s7.5 2.2 10.6 7.7c-3.1 5.5-6.7 7.7-10.6 7.7S4.5 17.5 1.4 12z"/>',
    h: '<circle cx="12" cy="12" r="5.1"/><circle cx="12" cy="12" r="2.7" fill="#fff"/><circle cx="13.3" cy="10.8" r=".9"/>' },
  community: { b: '<circle cx="4.8" cy="14.2" r="3.9"/><circle cx="19.2" cy="14.2" r="3.9"/><circle cx="12" cy="11.6" r="6.3"/>',
    h: '<circle cx="3.8" cy="13.8" r=".85"/><circle cx="5.9" cy="13.8" r=".85"/><circle cx="18.1" cy="13.8" r=".85"/><circle cx="20.2" cy="13.8" r=".85"/><circle cx="12" cy="11.6" r="7.4" fill="none" stroke="#000" stroke-width="1.4"/><circle cx="10" cy="11" r="1.25"/><circle cx="14" cy="11" r="1.25"/><path d="M9.9 14.3q2.1 1.5 4.2 0" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>' },
  authority: { b: '<circle cx="12" cy="15.2" r="7.4"/><path d="M5.5 8.4 4.7 3.2l3.9 2.6L12 1.5l3.4 4.3 3.9-2.6-.8 5.2z"/>',
    h: '<rect x="2" y="8.3" width="20" height="1.5"/><circle cx="9.3" cy="14.5" r="1.3"/><circle cx="14.7" cy="14.5" r="1.3"/><path d="M9.5 17.8q2.5 1.7 5 0" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/>',
    x: '<path d="m20.9 9.8.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z"/>' },
};

/** One agent's mark inside an SVG, 12px centred on 0,0 by default (Home's disc content). */
export default function AgentGlyph({ k, size = 12 }) {
  const id = `ag${useId().replace(/:/g, "")}`;
  const m = M[k] || M.squad;
  const html = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><g fill="#000">${m.h}</g></mask></defs><g mask="url(#${id})">${m.b}</g>${m.x || ""}`;
  return <svg x={-size / 2} y={-size / 2} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" overflow="visible" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
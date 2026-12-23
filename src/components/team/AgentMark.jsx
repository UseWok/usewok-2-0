import { useId } from "react";

// Each agent's own mark (the Home silhouettes, face cut out by a mask), with a gesture of its own on hover: no
// scaling, no spinning. Aura: a light crosses her shield. Atlas: his antenna pings and his lens scans. Nova: her pen
// writes a line. Orbit: his visor light sweeps across. Pulse: his megaphone sends two waves. Every face blinks.
const teeth = Array.from({ length: 8 }, (_, i) => <rect key={i} x="10.3" y="1.4" width="3.4" height="4.4" rx="1.1" transform={`rotate(${i * 45} 12 12)`} />);
const SHIELD = "M5.6 2.6h12.8a2.6 2.6 0 0 1 2.6 2.6v6.3c0 4.9-3.6 8.7-9 10.4-5.4-1.7-9-5.5-9-10.4V5.2a2.6 2.6 0 0 1 2.6-2.6z";

const MARKS = {
  strategy: {
    body: <path d={SHIELD} />,
    cut: <><g className="am-eyes"><rect x="6.4" y="8.8" width="4.2" height="2.3" rx="1.15" /><rect x="13.4" y="8.8" width="4.2" height="2.3" rx="1.15" /></g><path d="M9.6 15h4.8" fill="none" stroke="#000" strokeWidth="1.8" strokeLinecap="round" /></>,
    extra: (id) => <><clipPath id={`${id}c`}><path d={SHIELD} /></clipPath><g clipPath={`url(#${id}c)`}><g transform="rotate(24 12 12)"><rect className="am-sheen" x="-9" y="-6" width="4.5" height="36" /></g></g></>,
  },
  research: {
    body: <><rect x="11" y="2.4" width="2" height="4.4" rx="1" /><circle cx="12" cy="2.6" r="2" /><circle cx="12" cy="14.6" r="8.4" /></>,
    cut: <><circle cx="12" cy="14.6" r="4.7" /><circle className="am-pupil" cx="12" cy="14.6" r="2.2" fill="#fff" /></>,
    extra: () => <><circle className="am-ping" cx="12" cy="2.6" r="2" /><circle className="am-ping am-d2" cx="12" cy="2.6" r="2" /></>,
  },
  writer: {
    body: <rect x="2.6" y="7" width="12.9" height="14.6" rx="4.3" />,
    cut: <><g className="am-eyes"><circle cx="6.9" cy="12.8" r="1.35" /><circle cx="11.2" cy="12.8" r="1.35" /></g><rect x="6.2" y="16.3" width="5.8" height="1.8" rx=".9" /></>,
    extra: () => <>
      <path className="am-ink" d="M16.6 21.2c.8-.9 1.5.8 2.3 0s1.5.8 2.3 0 1.5.8 2.3 0" pathLength="1" />
      <g className="am-pen"><g transform="rotate(22 19.6 8.6)"><rect x="17.8" y="1.4" width="3.6" height="10.6" rx="1.3" /><path d="M17.8 13.1h3.6l-1.8 3.3z" /></g></g>
    </>,
  },
  techseo: {
    body: <><circle cx="12" cy="12" r="7.7" />{teeth}</>,
    cut: <><rect x="6.8" y="10" width="10.4" height="4" rx="2" /><circle className="am-scan" cx="12" cy="12" r="1.25" fill="#fff" /></>,
  },
  promoter: {
    body: <><circle cx="8.8" cy="12.5" r="7" /><path d="M14.3 9.3l5.2-3.1c.7-.4 1.5.1 1.5.9v10.8c0 .8-.8 1.3-1.5.9l-5.2-3.1z" /></>,
    cut: <><g className="am-eyes"><circle cx="6.7" cy="11.7" r="1.25" /><circle cx="10.7" cy="11.7" r="1.25" /></g><path d="M6.6 15.1q2.2 1.6 4.4 0" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" /><circle cx="8.8" cy="12.5" r="7.9" fill="none" stroke="#000" strokeWidth="1.5" /></>,
    extra: () => <><path className="am-wave" d="M22.4 9.5c.9 1.8.9 4.2 0 6" /><path className="am-wave am-w2" d="M24.3 7.6c1.6 3 1.6 6.8 0 9.8" /></>,
  },
};

export default function AgentMark({ k, size, x, y }) {
  const id = `am${useId().replace(/:/g, "")}`;
  const m = MARKS[k] || MARKS.strategy;
  return (
    <svg className="am" data-k={k} x={x} y={y} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" overflow="visible" aria-hidden="true">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <g fill="#000">{m.cut}</g>
        </mask>
      </defs>
      <g mask={`url(#${id})`}>{m.body}</g>
      {m.extra?.(id)}
    </svg>
  );
}
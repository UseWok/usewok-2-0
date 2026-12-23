import { useEffect, useState } from "react";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// One rolling column, NumberFlow style: starts at 0 on mount, then spins to its digit (and from digit to digit later).
function Digit({ d }) {
  const [n, setN] = useState(0);
  useEffect(() => { const r = requestAnimationFrame(() => setN(d)); return () => cancelAnimationFrame(r); }, [d]);
  return (
    <span className="nf-d">
      <span className="nf-sz">{d}</span>
      <span className="nf-col" style={{ transform: `translate(-50%, ${-n * 10}%)` }}>{DIGITS.map((x) => <span key={x}>{x}</span>)}</span>
    </span>
  );
}

// DataFast's number-flow figures: every digit rolls into place, other characters stay. Keys run from the right, so a
// changing value rolls each place from its old digit to its new one.
export default function NumberRoll({ value }) {
  const s = String(value ?? "");
  const chars = [...s];
  return (
    <span className="nf" aria-label={s}>
      <span className="nf-in" aria-hidden="true">
        {chars.map((c, i) => {
          const key = chars.length - i;
          return /\d/.test(c) ? <Digit key={`d${key}`} d={+c} /> : <span key={`s${key}${c}`} className="nf-s">{c}</span>;
        })}
      </span>
    </span>
  );
}
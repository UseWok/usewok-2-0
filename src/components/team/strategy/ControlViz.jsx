import { BadgeCheck, PauseCircle, Quote, ShieldCheck } from "lucide-react";

const ICONS = [ShieldCheck, Quote, BadgeCheck, PauseCircle];

// The guardrails that stay on whatever the team does.
export default function ControlViz({ v }) {
  return (
    <ul className="tm-ct">
      {v.items.map(([t, d], k) => {
        const I = ICONS[k % ICONS.length];
        return <li key={t} style={{ "--k": k }}><span className="tm-ct-ic"><I /></span><b>{t}</b><small>{d}</small><em><i />On</em></li>;
      })}
    </ul>
  );
}
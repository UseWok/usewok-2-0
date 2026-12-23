import { Sparkles } from "lucide-react";
import DomainMenu from "@/components/market/DomainMenu";
import { Favicon } from "@/components/market/parts";

// Analysed domain on the left, then the two competitors flagged today by UseWok's daily rules.
export default function MarketBar({ ws, data, onPick }) {
  return (
    <div className="mk-bar-top">
      <DomainMenu ws={ws} data={data} onPick={onPick} />
      {data.suggestions.map((s) => (
        <button key={s.domain} type="button" className="mk-sugg" data-tip={`AI suggested · ${s.reason}`} onClick={() => onPick(s.domain)}>
          <Sparkles className="mk-spark" aria-hidden="true" />
          <Favicon domain={s.domain} />
          <span>{s.domain}</span>
          <small>{s.reason}</small>
        </button>
      ))}
    </div>
  );
}
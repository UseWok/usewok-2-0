import { Card, Delta, Empty, pct } from "@/components/market/parts";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import { aiLogo } from "@/components/market/ai-logo";

// The landing "LLM Score" rows: one soft pill per assistant, filled in lavender up to its presence.
export default function PlatformsCard({ platforms }) {
  const { dark } = useWs2();
  return (
    <Card title="AI Platforms" sub="Presence observed on each assistant">
      {platforms.length ? (
        <ul className="mk-pills">
          {platforms.map((p, k) => (
            <li key={p.key} className="mk-pill" style={{ "--w": `${Math.min(100, p.v || 0)}%`, "--k": k }}>
              <img className="mk-pill-ic" src={aiLogo(p.logo, dark)} alt="" width="14" height="14" decoding="async" />
              <span className="mk-name">{p.name}</span>
              <Delta v={p.d} unit="" />
              <span className="mk-num">{pct(p.v)}</span>
            </li>
          ))}
        </ul>
      ) : <Empty>No assistant measured enough times on this period.</Empty>}
    </Card>
  );
}
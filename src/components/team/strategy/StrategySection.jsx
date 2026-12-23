import Reveal from "@/components/team/strategy/Reveal";
import Claim from "@/components/team/strategy/Claim";
import StrategyViz from "@/components/team/strategy/StrategyViz";
import AgentAvatar from "@/components/team/AgentAvatar";
import { AGENT } from "@/components/team/team-model";
import { Image } from "@/components/ui/image";

// One part of the strategy: its reasoning and its visual, on alternating sides with unequal widths; a wide visual
// (the plan) sits under its text across the page.
export default function StrategySection({ s, n, flip }) {
  const names = s.by.map((a) => AGENT[a]?.name).filter(Boolean);
  return (
    <Reveal id={`tm-sx-${s.id}`} className="tm-sx" data-agents={s.by.join(" ")} data-flip={flip || undefined} data-wide={s.wide || undefined}>
      <div className="tm-sx-text">
        <span className="tm-sx-k" style={{ "--d": 0 }}>{String(n).padStart(2, "0")} · {s.kicker}</span>
        <h2 style={{ "--d": 1 }}>{s.title}</h2>
        <div className="tm-wb" style={{ "--d": 2 }}>
          <span className="tm-faces">{s.by.map((a) => AGENT[a] && <AgentAvatar key={a} agent={AGENT[a]} size={22} />)}</span>
          <span>{s.verb} <b>{names.join(" & ")}</b></span>
        </div>
        {s.body.map((p, i) => (
          <p key={i} style={{ "--d": 3 + i }}>{p.map((seg, k) => (typeof seg === "string" ? seg : <Claim key={k} c={seg} />))}</p>
        ))}
      </div>
      {(s.viz || s.image) && (
        <div className="tm-sx-viz">
          {s.image && <Image className="tm-sx-img" src={s.image.url} alt={s.image.alt || ""} />}
          {s.viz && <StrategyViz v={s.viz} />}
        </div>
      )}
    </Reveal>
  );
}
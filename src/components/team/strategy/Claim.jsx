import * as Popover from "@radix-ui/react-popover";
import { ArrowUpRight } from "lucide-react";
import AgentAvatar from "@/components/team/AgentAvatar";
import { AGENT } from "@/components/team/team-model";

// A claim of the strategy: dotted underline; a click opens a small black window with the sources behind it.
export default function Claim({ c }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild><button type="button" className="tm-claim">{c.t}</button></Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="tm-src" side="top" align="center" sideOffset={10} collisionPadding={14}>
          <p className="tm-src-hd">Sources<em>{c.s.length}</em></p>
          <ul>
            {c.s.map((s, i) => {
              const row = <><img src={`/api/logo?domain=${s.domain}`} alt="" loading="lazy" /><div><b>{s.title}</b><small>{s.domain} · {s.at}</small>{s.note && <q>{s.note}</q>}</div>{s.url && <ArrowUpRight className="tm-src-go" />}</>;
              return <li key={i} style={{ "--k": i }}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{row}</a> : <div>{row}</div>}</li>;
            })}
          </ul>
          <p className="tm-src-ft"><AgentAvatar agent={AGENT.atlas} size={18} />Checked by Atlas before it was written</p>
          <Popover.Arrow className="tm-src-ar" width={12} height={6} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
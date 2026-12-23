import { useRef } from "react";
import AgentAvatar from "@/components/team/AgentAvatar";
import StatusChip from "@/components/team/StatusChip";
import AiAnswer from "@/components/team/chat/AiAnswer";
import AiComposer from "@/components/team/chat/AiComposer";
import DefenseWork from "@/components/team/DefenseWork";
import DayBoard from "@/components/team/tasks/DayBoard";
import { AiIcon } from "@/components/team/chat/ai-icons";
import { messageMission } from "@/components/team/chat/message-flow";
import { useStickBottom } from "@/components/team/chat/useStickBottom";
import { useTeamChat } from "@/components/team/useTeamChats";
import { openDfFlow } from "@/components/legacy/useDfRaw";
import { useWs2 } from "@/components/ws2/Ws2Provider";

// One agent: who it is, its work drawn by the original Defense page's code, then the conversation with it. The page
// opens on the latest message; every answer opens its own workflow.
export default function AgentPage({ agent, team }) {
  const { dark } = useWs2();
  const work = team.agents[agent.key];
  const chat = useTeamChat(agent.key);
  const end = useRef(null);
  const { away, follow, jump } = useStickBottom(end);
  const lastA = [...chat.msgs].reverse().find((m) => m.r === "a");
  const openFlow = (m) => {
    const asked = chat.msgs.slice(0, chat.msgs.indexOf(m)).reverse().find((x) => x.r === "u");
    const mission = messageMission(m, asked?.t);
    openDfFlow({ k: agent.glyph, n: agent.name, role: agent.role, missions: [mission], next: null }, mission, null, dark);
  };
  return (
    <div className="tm-ai">
      <div className="tt-ai__col tm-ai-body">
        <header className="tm-ai-hd">
          <AgentAvatar agent={agent} size={36} />
          <div><h1>{agent.name}<StatusChip status={work.state} /></h1><p>{agent.role}</p></div>
          {chat.msgs.length > 0 && <button type="button" className="tt-ai__ib" aria-label="New chat" title="New chat" onClick={chat.clear}><AiIcon name="pen" /></button>}
        </header>
        <DayBoard agent={agent} />
        <DefenseWork key={agent.key} agent={agent} sample={!!team.sample} />
        <div className="tt-ai__log" aria-live="polite">
          {chat.msgs.map((m) => (m.r === "u"
            ? <div key={m.id} className="tt-ai-u tt-ai-in"><div className="tt-ai-u__b">{m.t}</div></div>
            : <AiAnswer key={m.id} m={m} last={m === lastA} pin={follow} onFlow={openFlow} onDone={chat.done} onRegen={chat.regen} />))}
          <div ref={end} />
        </div>
      </div>
      <AiComposer agent={agent} busy={chat.busy} away={away} onJump={() => jump(true)} onSend={(t) => { chat.send(t); requestAnimationFrame(() => jump()); }} onStop={chat.stop} />
    </div>
  );
}
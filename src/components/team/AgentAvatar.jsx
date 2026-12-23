import AgentMark from "@/components/team/AgentMark";

// An agent's own mark on a neutral tile: the same ink for every agent; on hover the tile warms and the mark moves.
export default function AgentAvatar({ agent, size = 40 }) {
  return (
    <span className="tm-av" style={{ "--s": `${size}px` }} aria-hidden="true">
      <AgentMark k={agent.glyph} />
    </span>
  );
}
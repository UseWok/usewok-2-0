import { UsersRound } from "lucide-react";
import LegacyShadow from "@/components/legacy/LegacyShadow";
import DefenseNav from "@/components/team/DefenseNav";
import RailSkeleton from "@/components/team/RailSkeleton";
import { useRail } from "@/components/team/useRail";
import { useWs2 } from "@/components/ws2/Ws2Provider";

const PanelIcon = () => (
  <svg viewBox="0 0 18 18" className="tm-rail-pico" aria-hidden="true">
    <line x1="6.25" y1="2.75" x2="6.25" y2="15.25" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
  </svg>
);

// The AI team's column: the original Defense rail, drawn with the workspace's own styles. Open when there is room,
// folded to the marks otherwise (the original data-rail behaviour), a sheet over the page on small screens.
export default function TeamRail({ team }) {
  const r = useRail();
  const { dark } = useWs2() || {};
  const inLink = (e) => e.nativeEvent.composedPath().some((n) => n.tagName === "A");
  return (
    <>
    {!r.desktop && <button type="button" className="tm-rail-shade" data-on={r.open || undefined} tabIndex={-1} aria-label="Close the AI team sidebar" onClick={r.dismiss} />}
    <aside className="tm-rail" data-state={r.open ? "open" : "closed"} data-presentation={r.desktop ? "inline" : "overlay"}
      style={{ "--rail-w": "232px" }} aria-label="AI team" onClick={(e) => { if (!r.desktop && inLink(e)) r.dismiss(); }}
      onKeyDown={(e) => { if (e.key === "Escape" && !r.desktop && r.open) r.dismiss(); }}>
      <div className="tm-rail-hd">
        <h2><UsersRound aria-hidden="true" /><span>AI Team</span></h2>
        <span className="tm-rail-tg">
          <button type="button" onClick={r.toggle} aria-expanded={r.open} aria-label={r.open ? "Hide the AI team sidebar" : "Show the AI team sidebar"}><PanelIcon /></button>
        </span>
      </div>
      <LegacyShadow dark={dark} hostClass="tm-rail-lg" className="h-full" fallback={<RailSkeleton />} attrs={{ "data-rail": true, "data-nav-open": r.open }}>
        <DefenseNav team={team} />
      </LegacyShadow>
    </aside>
    </>
  );
}
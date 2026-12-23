import { useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, Brain, Compass, ScanSearch } from "lucide-react";
import RailItem, { legacyIcon, RAIL_OFF } from "@/components/team/RailItem";
import { useRailPill } from "@/components/team/useRailPill";
import { AGENTS } from "@/components/team/team-model";
import { isLive } from "@/components/team/team-format";
import { memScore } from "@/components/team/memory-score";

const CHEV = '<svg class="tt-dfn-cv" viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M6 8.5a.75.75 0 0 1-.53-.22L2.47 5.28a.75.75 0 0 1 1.06-1.06L6 6.69l2.47-2.47a.75.75 0 1 1 1.06 1.06l-3 3A.75.75 0 0 1 6 8.5z"/></svg>';
const ic = (I) => <I className="size-4.5 flex-none" strokeWidth={1.5} aria-hidden="true" />;
const PAGES = [
  { to: "/workspace/team", label: "Strategy", icon: Compass, exact: true },
  { to: "/workspace/team/activity", label: "Activity", icon: Activity },
  { to: "/workspace/team/technical", label: "Website health", icon: ScanSearch },
];

// The original Defense rail (public/tt-df-tv.js nav()), markup for markup: the sliding pill, the pages, the agents
// folded under one header like the Daily AI Squad, and the memory at the bottom where Alerts sat.
export default function DefenseNav({ team }) {
  const path = useRouterState({ select: (s) => s.location.pathname }).replace(/\/$/, "");
  const [fold, setFold] = useState(true);
  const group = useRef(null);
  const mem = team ? memScore(team.knowledge) : null;
  const anyLive = AGENTS.some((a) => isLive(team?.agents[a.key]?.state));
  useRailPill(group, [path, fold, team]);
  return (
    <div className="relative z-30 h-full shrink-0 w-58">
      <nav aria-label="The team" data-testid="scroll views" className="absolute inset-y-0 left-0 flex flex-col gap-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg bg-card px-3 py-1 w-58 motion-safe:transition-width motion-safe:duration-quick motion-safe:ease-smooth">
        <div className="flex min-h-0 flex-1 flex-col gap-1">
          <div ref={group} role="group" aria-label="The team" data-testid="scroll modes" className="relative isolate mt-2 flex shrink-0 flex-col gap-0.5">
            <span aria-hidden="true" className="tt-dfn-ind" />
            {PAGES.map((p) => (
              <RailItem key={p.to} to={p.to} label={p.label} icon={ic(p.icon)} on={p.exact ? path === p.to : path.startsWith(p.to)} />
            ))}
            <button type="button" className={`${RAIL_OFF} tt-dfn-sq`} data-df-fold="" data-dfa-host="" aria-expanded={fold} data-live={anyLive || undefined} onClick={() => setFold(!fold)}>
              <span className="tt-dfn-ic" dangerouslySetInnerHTML={{ __html: `${legacyIcon("squad")}<i class="tt-dfn-dot"></i>` }} />
              <span className="tt-dfn-tx whitespace-nowrap">AI agents</span>
              <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: CHEV }} />
            </button>
            <div className="tt-dfn-sub" data-open={fold || undefined}>
              <div>
                {AGENTS.map((a) => (
                  <RailItem key={a.key} to="/workspace/team/$agent" params={{ agent: a.key }} label={a.name} mark={a.glyph}
                    on={path === `/workspace/team/${a.key}`} live={isLive(team?.agents[a.key]?.state)} />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-auto flex shrink-0 flex-col gap-1">
            <Link to="/workspace/team/memory" className={`${RAIL_OFF} tt-dfal-b`} aria-current={path === "/workspace/team/memory" ? "page" : undefined}>
              <span className="tt-dfal-ic"><Brain strokeWidth={1.5} aria-hidden="true" /></span>
              <span className="tt-dfal-l tt-dfn-tx">Memory{mem && <small>{mem.pct}% complete</small>}</span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}
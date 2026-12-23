import { useRouterState } from "@tanstack/react-router";
import { AGENT } from "@/components/team/team-model";

const PAGES = { "": "Strategy", activity: "Activity", memory: "Memory", technical: "Website health" };

// The 60 px bar over the page, like the original workspace: where you are, aligned with the column's header.
export default function TeamTopBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const seg = path.replace(/\/+$/, "").split("/workspace/team")[1]?.replace(/^\//, "") || "";
  const label = PAGES[seg] ?? AGENT[seg]?.name ?? "Strategy";
  return (
    <div className="tm-top">
      <nav aria-label="Location"><span>AI Team</span><i aria-hidden="true">/</i><span aria-current="page">{label}</span></nav>
    </div>
  );
}
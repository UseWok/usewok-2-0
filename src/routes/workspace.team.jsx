import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useTeam } from "@/components/team/useTeam";
import { TeamChatsProvider } from "@/components/team/useTeamChats";
import TeamRail from "@/components/team/TeamRail";
import TeamSkeleton from "@/components/team/TeamSkeleton";
import TeamTopBar from "@/components/team/TeamTopBar";
import teamCss from "@/styles/team-all.css?url";

const DM_SANS = "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,500;9..40,600&display=swap";

export const Route = createFileRoute("/workspace/team")({
  head: () => ({
    meta: [{ title: "Team · UseWok" }],
    links: [{ rel: "stylesheet", href: DM_SANS }, { rel: "stylesheet", href: teamCss }],
  }),
  component: TeamLayout,
});

// Team: the rail on the left (strategy, the five agents, memory, autonomy), the chosen page on the right.
function TeamLayout() {
  const { q } = useTeam();
  const d = q.data;
  return (
    <TeamChatsProvider>
      <div className="tm tm-shell">
        <TeamRail team={d} />
        <div className="tm-main">
          <TeamTopBar />
          {d ? <Outlet /> : <TeamSkeleton error={q.error?.message} />}
        </div>
      </div>
    </TeamChatsProvider>
  );
}
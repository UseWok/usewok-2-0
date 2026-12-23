import { createFileRoute } from "@tanstack/react-router";
import { useTeam } from "@/components/team/useTeam";
import DefenseActivity from "@/components/team/activity/DefenseActivity";
import DayBoard from "@/components/team/tasks/DayBoard";

export const Route = createFileRoute("/workspace/team/activity")({
  head: () => ({ meta: [{ title: "Activity · Team · UseWok" }] }),
  component: ActivityPage,
});

// What the team runs now, what comes next, then what it did: the original Defense briefing, for the whole team.
function ActivityPage() {
  const { q } = useTeam();
  return (
    <div className="tm-pane">
      <header className="tm-feed-hd"><h1>Activity</h1></header>
      <DayBoard />
      <DefenseActivity sample={!!q.data.sample} />
    </div>
  );
}
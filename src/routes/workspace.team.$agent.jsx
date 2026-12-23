import { createFileRoute, notFound } from "@tanstack/react-router";
import { useTeam } from "@/components/team/useTeam";
import { AGENT } from "@/components/team/team-model";
import AgentPage from "@/components/team/AgentPage";

export const Route = createFileRoute("/workspace/team/$agent")({
  beforeLoad: ({ params }) => { if (!AGENT[params.agent]) throw notFound(); },
  head: ({ params }) => ({ meta: [{ title: `${AGENT[params.agent]?.name || "Agent"} · Team · UseWok` }] }),
  component: AgentRoute,
});

function AgentRoute() {
  const { agent } = Route.useParams();
  const { q } = useTeam();
  return <AgentPage key={agent} agent={AGENT[agent]} team={q.data} />;
}
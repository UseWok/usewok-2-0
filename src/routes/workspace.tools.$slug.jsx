import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import ToolHost from "@/components/tools/ToolHost";
import { TOOL_BY_SLUG, TOOL_STYLES } from "@/lib/free-tools";

export const Route = createFileRoute("/workspace/tools/$slug")({
  loader: ({ params }) => { if (!Object.hasOwn(TOOL_BY_SLUG, params.slug)) throw notFound(); },
  head: ({ params }) => ({ meta: [{ title: `${TOOL_BY_SLUG[params.slug]?.name || "Tool"} · UseWok` }], links: TOOL_STYLES.map((href) => ({ rel: "stylesheet", href })) }),
  component: ToolPage,
});

function ToolPage() {
  const tool = TOOL_BY_SLUG[Route.useParams().slug];
  return (
    <div className="ft fts">
      <header className="fts-hd">
        <Link to="/workspace/tools" className="fts-back">All tools</Link>
        <h1>{tool.name}</h1>
        <p>{tool.d}</p>
      </header>
      <ToolHost key={tool.id} tool={tool} />
    </div>
  );
}
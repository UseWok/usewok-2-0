import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import ToolTiles from "@/components/tools/ToolTiles";
import { FREE_TOOLS, TOOL_CATS, TOOL_STYLES } from "@/lib/free-tools";

export const Route = createFileRoute("/workspace/tools/")({
  head: () => ({ meta: [{ title: "Tools · UseWok" }], links: TOOL_STYLES.map((href) => ({ rel: "stylesheet", href })) }),
  component: ToolsPage,
});

function ToolsPage() {
  const [cat, setCat] = useState("all");
  return (
    <div className="ft fts">
      <header className="fts-hd"><h1>Tools</h1></header>
      <div className="fts-f" role="group" aria-label="Filter the tools">
        {TOOL_CATS.map(([key, label]) => <button key={key} type="button" aria-pressed={cat === key} onClick={() => setCat(key)}>{label}</button>)}
      </div>
      <ToolTiles tools={FREE_TOOLS.filter((t) => cat === "all" || t.cat === cat)} />
    </div>
  );
}
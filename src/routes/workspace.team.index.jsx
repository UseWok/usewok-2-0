import { useMemo, useRef } from "react";
import LiveCursors from "@/components/team/strategy/LiveCursors";
import { createFileRoute } from "@tanstack/react-router";
import { useTeam } from "@/components/team/useTeam";
import { currentDoc } from "@/components/team/strategy/strategy-real";
import StrategyHero from "@/components/team/strategy/StrategyHero";
import StrategySection from "@/components/team/strategy/StrategySection";

export const Route = createFileRoute("/workspace/team/")({
  head: () => ({ meta: [{ title: "Strategy · Team · UseWok" }] }),
  component: StrategyPage,
});

// The strategy the agents prepared, ready to run: the promise and its curve, then each part, sides alternating.
function StrategyPage() {
  const { q } = useTeam();
  const doc = useMemo(() => currentDoc(q.data), [q.data]);
  const root = useRef(null);
  let side = 0;
  return (
    <article className="tm-doc" ref={root}>
      <LiveCursors rootRef={root} team={q.data} />
      <StrategyHero doc={doc} />
      {doc.sections.map((s, i) => <StrategySection key={s.id} s={s} n={i + 1} flip={!s.wide && side++ % 2 === 1} />)}
      <footer className="tm-doc-end">Re-assessed every Monday by Aura from what the team measured. Every claim links to its source.</footer>
    </article>
  );
}
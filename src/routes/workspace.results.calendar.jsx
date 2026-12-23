import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useResults } from "@/components/results/useResults";
import CalendarCard from "@/components/results/calendar/CalendarCard";
import ResultsSkeleton from "@/components/results/ResultsSkeleton";
import calendarCss from "@/styles/results-calendar.css?url";

export const Route = createFileRoute("/workspace/results/calendar")({
  head: () => ({ meta: [{ title: "Calendar · Results · UseWok" }], links: [{ rel: "stylesheet", href: calendarCss }] }),
  component: CalendarView,
});

// Calendar: every scheduled and published article and post of the workspace, month by month.
function CalendarView() {
  const q = useResults();
  const [now] = useState(() => Date.now());
  if (!q.data) return <ResultsSkeleton error={q.error?.message} />;
  return (
    <div className="rs-view" data-busy={q.isFetching || undefined}>
      <CalendarCard calendar={q.data.calendar || { items: [] }} brand={q.data.brand} now={now} />
    </div>
  );
}
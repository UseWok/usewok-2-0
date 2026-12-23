import KpiStrip from "@/components/results/KpiStrip";

// The DataFast head without the AI chart: the figures row, and whatever chart the view has below it.
export default function StripCard({ items, series, onSeries, children }) {
  return (
    <section className="mk-card rs-hero" data-solo={children ? undefined : ""}>
      <KpiStrip items={items} series={series} onSeries={onSeries || (() => {})} />
      {children}
    </section>
  );
}
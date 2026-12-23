// Same shapes as the page, so nothing jumps when the numbers arrive.
export default function MarketSkeleton({ error }) {
  if (error) return <p className="mk-empty" role="alert">{error}</p>;
  return (
    <div className="mk mk-skel" aria-busy="true" aria-label="Loading">
      <div className="mk-bar-top"><i className="mk-sk mk-sk-pill" /><i className="mk-sk mk-sk-pill" /><i className="mk-sk mk-sk-pill" /></div>
      <div className="mk-grid">
        <i className="mk-sk mk-sk-card mk-vis" /><i className="mk-sk mk-sk-card" />
        <i className="mk-sk mk-sk-card mk-sk-sm" /><i className="mk-sk mk-sk-card mk-sk-sm" />
      </div>
      <i className="mk-sk mk-sk-card mk-sk-sm" />
    </div>
  );
}
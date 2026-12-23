// Same shapes as the views, so nothing jumps when the figures arrive.
export default function ResultsSkeleton({ error }) {
  if (error) return <p className="mk-empty" role="alert">{error}</p>;
  return (
    <div className="rs-view mk-skel" aria-busy="true" aria-label="Loading">
      <i className="mk-sk rs-sk-hero" />
      <div className="mk-grid rs-half"><i className="mk-sk mk-sk-card" /><i className="mk-sk mk-sk-card" /></div>
    </div>
  );
}
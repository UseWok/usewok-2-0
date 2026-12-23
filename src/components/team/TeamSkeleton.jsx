const LINES = [["62%", 30], ["44%", 30], ["88%"], ["80%"], ["52%"]];

// The Team page's shape while it loads (or the reason it could not): a heading, its text, then the first card.
export default function TeamSkeleton({ error }) {
  if (error) return <div className="tm"><p className="tm-guard">{error}</p></div>;
  return (
    <div className="tm tm-load" aria-busy="true" aria-label="Loading your team">
      {LINES.map(([width, height], k) => <i key={k} className="tm-sk" style={{ width, height }} />)}
      <i className="tm-sk" style={{ height: 360, marginTop: 18, borderRadius: 16 }} />
    </div>
  );
}
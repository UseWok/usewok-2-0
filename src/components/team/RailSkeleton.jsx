// The AI team column while its styles load: the three pages, the agents header, the five agents and the memory.
export default function RailSkeleton() {
  return (
    <div className="tm-rail-sk" aria-busy="true" aria-label="Loading the AI team">
      {[0, 1, 2, 3].map((k) => <span key={k}><i className="tm-sk" /><i className="tm-sk" style={{ width: `${62 - k * 7}%` }} /></span>)}
      <div className="tm-rail-sk__ag">
        {[0, 1, 2, 3, 4].map((k) => <span key={k}><i className="tm-sk tm-rail-sk__dot" /><i className="tm-sk" style={{ width: `${44 + (k % 3) * 9}%` }} /></span>)}
      </div>
      <span className="tm-rail-sk__mem"><i className="tm-sk" /><i className="tm-sk" style={{ width: "48%" }} /></span>
    </div>
  );
}
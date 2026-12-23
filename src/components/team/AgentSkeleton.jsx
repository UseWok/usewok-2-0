// The agent's work while it loads: each mission's title, its "Working" line and its steps, in place, so nothing jumps.
export default function AgentSkeleton() {
  return (
    <div className="tm-ask-sk" aria-busy="true" aria-label="Loading the agent's work">
      {[0, 1, 2].map((k) => (
        <div key={k} className="tm-ask-sk__m" style={{ "--k": k }}>
          <i className="tm-sk tm-ask-sk__t" />
          <i className="tm-sk tm-ask-sk__s" />
          {[0, 1, 2].map((j) => (
            <span key={j} className="tm-ask-sk__r"><i className="tm-sk tm-ask-sk__ic" /><i className="tm-sk" style={{ width: `${72 - j * 14}%` }} /></span>
          ))}
        </div>
      ))}
    </div>
  );
}
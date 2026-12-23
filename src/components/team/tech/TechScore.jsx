const R = 52, C = 2 * Math.PI * R;
const level = (v) => (v == null ? ["none", "Not checked"] : v >= 80 ? ["ok", "Healthy"] : v >= 50 ? ["mid", "Can improve"] : ["bad", "Needs work"]);

// One score out of 100 as a large ring: what it is, and one word on how it stands.
export default function TechScore({ label, logos, v }) {
  const [tone, word] = level(v);
  return (
    <div className="tq-score" data-t={tone} role="img" aria-label={`${label}: ${v ?? "not checked"}${v == null ? "" : " out of 100"}`}>
      <div className="tq-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r={R} />
          <circle cx="60" cy="60" r={R} className="tq-ring-v" strokeDasharray={C} strokeDashoffset={C * (1 - (v || 0) / 100)} />
        </svg>
        <b>{v ?? "–"}</b>
      </div>
      <div>
        <span className="tq-logos">{logos.map((l) => <img key={l} src={l} alt="" width="18" height="18" />)}</span>
        <h2>{label}</h2>
        <p>{word}</p>
      </div>
    </div>
  );
}
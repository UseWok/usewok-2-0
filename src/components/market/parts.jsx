// Small shared pieces of the Market cards.
export function Card({ title, sub, aside, className = "", children }) {
  return (
    <section className={`mk-card ${className}`}>
      <header className="mk-card-hd">
        <div className="mk-card-tt"><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function Delta({ v, unit = " pts" }) {
  if (v == null) return <span className="mk-delta">–</span>;
  const r = Math.round(v * 10) / 10;
  return <span className={`mk-delta ${r > 0 ? "is-up" : r < 0 ? "is-down" : ""}`}>{r > 0 ? "+" : r < 0 ? "−" : "±"}{Math.abs(r)}{unit}</span>;
}

export const pct = (v) => (v == null ? "–" : `${Math.round(v)}%`);

export function Favicon({ domain, src }) {
  return <img className="mk-fav" src={src || `/api/logo?domain=${domain}`} alt="" width="16" height="16" loading="lazy" decoding="async" />;
}

export function Bar({ v, max = 100, muted, rival }) {
  return <i className={`mk-bar ${muted ? "is-muted" : rival ? "is-rival" : ""}`}><b style={{ width: `${Math.min(100, ((v || 0) / (max || 1)) * 100)}%` }} /></i>;
}

export function Empty({ children }) {
  return <p className="mk-empty">{children}</p>;
}
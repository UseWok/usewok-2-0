import { Favicon } from "@/components/market/parts";

const path = (u) => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, "") + x.pathname).replace(/\/$/, ""); } catch { return u; } };

export default function SourceDetail({ s }) {
  return (
    <div className="mk-detail">
      <p className="mk-detail-meta">Cited in {s.answers} answers</p>
      <h3>Pages cited</h3>
      <ul>{s.pages.map((p) => <li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer">{path(p.url)}</a><span>{p.n}×</span></li>)}</ul>
      <h3>Questions</h3>
      <ul>{s.prompts.map((p) => <li key={p.q}><span className="mk-clip">{p.q}</span><span>{p.n}×</span></li>)}</ul>
      {s.rivals.length > 0 && <>
        <h3>Brands present</h3>
        <div className="mk-chips">{s.rivals.map((r) => <span key={r.d} className="mk-chip"><Favicon domain={r.d} />{r.d}<em>{r.n}</em></span>)}</div>
      </>}
      <h3>What UseWok can do</h3>
      <p className="mk-action">{s.action}</p>
    </div>
  );
}
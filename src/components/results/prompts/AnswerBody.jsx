import ReactMarkdown from "react-markdown";
import { ArrowUpRight } from "lucide-react";
import { dayLabel } from "@/components/market/chart-path";

const path = (u) => { try { const x = new URL(u); return (x.pathname + x.search).replace(/\/$/, "") || "/"; } catch { return u; } };

// One assistant's exact answer: what it concluded about the brand, the text as it was written, and every source it cited.
export default function AnswerBody({ a }) {
  return (
    <article className="pd-ans" key={a.k}>
      <div className="pd-meta">
        <span className="pd-pill" data-tone={a.named ? "up" : "off"}>{a.named ? "Names you" : "Does not name you"}</span>
        {a.position && <span className="pd-pill">Position #{a.position}</span>}
        {a.sentiment != null && <span className="pd-pill" data-tone={a.sentiment >= 60 ? "up" : a.sentiment < 40 ? "down" : undefined}>Tone {a.sentiment}/100</span>}
        <span className="pd-when">{dayLabel(a.at)}{a.model ? ` · ${a.model}` : ""}</span>
      </div>
      {a.evidence && <blockquote className="pd-quote">{a.evidence}</blockquote>}
      <div className="pd-md">
        {a.text ? <ReactMarkdown components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}>{a.text}</ReactMarkdown> : <p className="pd-none">The answer text was not stored for this scan.</p>}
      </div>
      <section className="pd-src" aria-label="Sources">
        <h4>Sources <small>{a.sources.length}</small></h4>
        {a.sources.length ? (
          <ol>
            {a.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" data-own={s.own || undefined}>
                  <img src={`/api/logo?domain=${encodeURIComponent(s.domain)}`} alt="" loading="lazy" />
                  <span className="pd-src-d">{s.domain}</span>
                  <span className="pd-src-p">{path(s.url)}</span>
                  {s.own && <em>Your site</em>}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        ) : <p className="pd-none">This answer cited no source.</p>}
      </section>
    </article>
  );
}
import { dayLabel } from "@/components/market/chart-path";

const NEXT = {
  Monitoring: "UseWok keeps measuring this question every day and opens an intervention when the gap holds.",
  "In preparation": "The UseWok team is preparing the content for this question.",
  "In progress": "The content for this question is being reviewed or scheduled.",
  Done: "The content is live. Its effect shows in the next answers.",
};

export default function GapDetail({ g }) {
  return (
    <div className="mk-detail">
      <p className="mk-detail-meta">{g.rival} is named in {Math.round(g.rivalV)}% of {g.answers} answers, against {Math.round(g.focus)}%.</p>
      <h3>Observations</h3>
      <ul className="mk-obs">
        {g.evidence.map((o, k) => (
          <li key={k}>
            <span className="mk-obs-hd">{o.logo && <img src={o.logo} alt="" width="12" height="12" />}{o.engine}<time>{dayLabel(o.at)}</time></span>
            {o.quote && <q>{o.quote}</q>}
          </li>
        ))}
      </ul>
      <h3>Intervention</h3>
      <p className="mk-action">{g.content ? `${g.content}. ` : ""}{NEXT[g.intervention]}</p>
    </div>
  );
}
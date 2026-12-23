import { AtSign, Link2, Medal, MessagesSquare, Smile, Swords, Trophy } from "lucide-react";
import RankCard from "@/components/results/RankCard";
import { num } from "@/components/results/format";

const IC = { named: AtSign, linked: Link2, top3: Medal, first: Trophy, positive: Smile, chosen: Swords, asked: MessagesSquare };
const icon = (k) => { const I = IC[k] || AtSign; return <span className="df-goal-ic"><I aria-hidden="true" /></span>; };
const delta = (v) => v != null && <em className={`mk-delta ${v > 0 ? "is-up" : v < 0 ? "is-down" : ""}`}>{v > 0 ? "+" : ""}{Math.round(v)}%</em>;
// what each outcome means, said the way a buyer's AI answer behaves
const GOAL = { named: "Mention you", linked: "Link to your site", top3: "Rank you in the top 3", first: "Recommend you first", positive: "Speak well of you", chosen: "Pick you over a rival" };
const STEP = { asked: "Answer a buyer's question", named: "Mention you", top3: "Rank you in the top 3", first: "Recommend you first", linked: "Recommend you first and link to you" };
const share = (n, of) => (of ? Math.round((n / of) * 100) : 0);

// Goals: how many AI answers reached each outcome. Funnel: from an answer to a first-place recommendation that links
// to the site, each step keeping only the answers of the step before.
export default function GoalsCard({ d }) {
  const goals = d.ai.goals || [], funnel = d.ai.funnel || [], total = funnel[0]?.n || 0;
  const hint = (end) => <>Out of <b>{num(total)}</b> AI answers this period, {end}</>;
  return (
    <RankCard label="Goals" tabs={[
      {
        key: "goals", label: "Goals", count: goals.length || null, metric: "AI answers", empty: "No AI answer stored on this period yet.",
        hint: hint("how many did each of these."),
        rows: total ? goals.map((g) => ({ key: g.k, label: GOAL[g.k] || g.label, icon: icon(g.k), tag: delta(g.d), bar: g.n, value: num(g.n), sub: `${g.rate ?? 0}% of answers` })) : [],
      },
      {
        key: "funnel", label: "Funnel", metric: "AI answers", empty: "No AI answer stored on this period yet.",
        hint: hint("how many went one step further each time."),
        rows: total ? funnel.map((s, i) => ({
          key: s.k, label: STEP[s.k] || s.label, icon: icon(s.k), bar: s.n, value: num(s.n),
          sub: i ? `${share(s.n, funnel[i - 1].n)}% of the step before` : "every answer",
        })) : [],
      },
    ]} />
  );
}
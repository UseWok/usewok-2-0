import { num, relDelta } from "@/components/results/format";
import { aiKpis } from "@/components/results/view-kpis";
import { overviewKpis } from "@/components/results/kpis";

const pick = (list, key, extra) => ({ ...list.find((m) => m.key === key), ...extra });

function mentions(d) {
  const m = d.ai.mentions || {}, base = aiKpis(d)[0];
  return { key: "men", label: "Brand mentions", v: m.v ?? null, display: num(m.v), d: relDelta(m.v, m.prev), unit: "%", series: "c",
    source: base.source, method: "AI answers naming the brand over the period.", short: "No valid answers", note: "No previous period" };
}

/** The Overview strip, AI Search only (Google has its own view): every figure opens its own daily chart. */
export function overviewStrip(d) {
  const ai = aiKpis(d);
  return [
    pick(ai, "vis", { series: "v" }),
    pick(ai, "cit", { series: "ci" }),
    pick(ai, "sov", { series: "sov" }),
    pick(ai, "pos", { label: "Avg. position", series: "pos" }),
    pick(ai, "sent", { label: "Sentiment", series: "sent" }),
    mentions(d),
    { key: "obs", label: "Answers observed", v: d.ai.observations, display: num(d.ai.observations), series: "n", note: `${d.ai.engines.length} assistants`, source: "UseWok AI answer scans", method: "Valid answers stored over the period." },
  ];
}
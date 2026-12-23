// UseWok AI inspects the Explorer of the workspace: each page (Prompts, AI answer, Verbatim, Sentiment, Competitors)
// is read from the stored AI answers. `data` goes to the model; `rows` are the real figures shown in its reasoning.
import { homeMetricsPayload } from "@/lib/home-metrics-payload.server";

export const PAGES = { prompts: "Prompts", answers: "AI answer", verbatim: "Verbatim", sentiment: "Sentiment", competitors: "Competitors", trends: "Trends" };
const VERDICT = { c: "cites you", r: "cites you with reservations", m: "mentions you without citing you", n: "does not mention you", f: "failed", u: "no answer" };
const cut = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const sign = (t, unit = "") => (t == null ? "" : `${t > 0 ? "+" : t < 0 ? "−" : ""}${Math.abs(t)}${unit}`);

export function explorerPages(X, search = null) {
  const name = (k) => (X.models || []).find((m) => m.k === k)?.n || k;
  const prompts = (X.prompts || []).slice(0, 10);
  const brands = X.ranking?.brands || [];
  const quotes = (X.quotes || []).slice().sort((a, b) => (b.n || 0) - (a.n || 0)).slice(0, 10);
  return {
    prompts: {
      data: prompts.map((p) => ({ question: p.t, answers_citing_you: `${p.cited}/${p.sampled}`, avg_rank: p.rank, most_cited_rival: p.lead?.n || null })),
      rows: prompts.slice(0, 5).map((p) => ({ t: cut(p.t, 90), v: `${p.cited}/${p.sampled}`, sub: p.lead?.k ? p.lead.n : "", logo: p.lead?.logo || "" })),
    },
    answers: {
      data: prompts.slice(0, 4).map((p) => ({ question: p.t, answers: Object.entries(p.res || {}).map(([k, r]) => ({ assistant: name(k), verdict: VERDICT[r.v] || r.v, excerpt: cut(r.text, 600) })) })),
      rows: prompts.slice(0, 4).flatMap((p) => Object.entries(p.res || {}).filter(([, r]) => r.text).slice(0, 1).map(([k, r]) => ({ t: cut(p.t, 70), v: VERDICT[r.v] || "", sub: name(k), m: k }))),
    },
    verbatim: {
      data: quotes.map((q) => ({ quote: q.t, assistant: name(q.m), tone: q.tone, times_said: q.n })),
      rows: quotes.slice(0, 5).map((q) => ({ t: `“${cut(q.t, 90)}”`, v: `${q.n || 1}×`, sub: name(q.m), m: q.m })),
    },
    sentiment: {
      data: (X.sentiment || []).map((s) => ({ assistant: name(s.m), positive_pct: s.pos, neutral_pct: s.neu, reserved_pct: s.res, answers_measured: s.count, praised_for: s.words })),
      rows: (X.sentiment || []).slice(0, 6).map((s) => ({ t: name(s.m), v: `${Math.round(s.pos)}% positive`, sub: `${s.count} answers`, m: s.m })),
    },
    competitors: {
      data: { period_days: X.ranking?.days, brands: brands.map((b) => ({ brand: b.n, yours: b.own, visibility_pct: b.vis?.v, visibility_change: b.vis?.t, share_of_voice_pct: b.sov?.v, avg_position: b.pos?.v, win_rate_pct: b.win?.v, sentiment: b.sent?.v })) },
      rows: brands.slice().sort((a, b) => (b.vis?.v ?? -1) - (a.vis?.v ?? -1)).slice(0, 6).map((b) => ({ t: b.n, v: b.vis?.v == null ? "–" : `${b.vis.v}%`, sub: b.vis?.t == null ? "" : `${sign(b.vis.t)} pts`, logo: b.logo })),
    },
    // what is rising: in the workspace's own AI answers, and in Google searches of its priority countries
    trends: {
      data: { ai_answers: X.trends || null, google_trending_searches: (search?.items || []).map((s) => ({ search: s.title, country: s.geo, approx_searches: s.traffic, relevant_to_workspace: s.relevant, shared_words: s.matches, news: s.news.map((n) => `${n.title} (${n.source})`) })) },
      rows: [...(X.trends?.topics || []).slice(0, 3).map((t) => ({ t: `“${t.t}”`, v: `${t.now} answers`, sub: `${t.before} the week before` })),
        ...(search?.items || []).filter((s) => s.relevant).slice(0, 3).map((s) => ({ t: s.title, v: s.traffic, sub: `Google · ${s.geo.toUpperCase()}` }))],
    },
  };
}

export async function workspaceExplorer(context, ws, profile, isAdmin) {
  const payload = await homeMetricsPayload(context, ws, { profile, isAdmin });
  return payload.explorer;
}
import { createFileRoute } from "@tanstack/react-router";
import { buildDemoRows } from "@/lib/explorer-demo.server";
import { buildExplorer } from "@/lib/server/scan-analytics";

// TEMPORARY self-test: builds the Explorer payload from in-memory demo rows (no database access).
export const Route = createFileRoute("/api/zz-explorer-selftest")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const rows = buildDemoRows("ws_test", "usewok.com").map((r, i) => ({ ...r, id: "r" + i, created_at: r.observed_at }));
        const X = buildExplorer(rows, "ws_test", "Usewok", "usewok.com", "business");
        if (new URL(request.url).searchParams.get("s")) { const S = X.ranking.series; return Response.json({ days: S.days.length, first: S.days[0], last: S.days.at(-1), prompts: S.prompts.slice(0, 4), diff: S.prompts.map((p) => p.d), rows: S.rows.length, sample: S.rows.slice(0, 2), bytes: JSON.stringify(S).length }); }
        if (new URL(request.url).searchParams.get("r")) return Response.json(X.ranking.brands.map((b) => ({ n: b.n, vis: b.vis, sov: b.sov, pos: b.pos, win: b.win, sent: b.sent, a: b.answers, m: b.mentions })));
        const p = X.prompts[0];
        const days = new Set(p.observations.map((o) => o.created_at.slice(0, 10)));
        return Response.json({
          rows: rows.length,
          quotes: X.quotes.length, mentionsTotal: X.mentionsTotal,
          dupQuotes: X.quotes.length - new Set(X.quotes.map((q) => q.promptId + q.t)).size,
          maxRepeat: Math.max(...X.quotes.map((q) => q.n)),
          sampleQuotes: X.quotes.slice(0, 2).map((q) => ({ t: q.t, n: q.n, ms: q.ms.length, at: q.at })),
          sentiment: X.sentiment.map((s) => ({ m: s.m, pos: s.pos, neu: s.neu, res: s.res, count: s.count, words: s.words.slice(0, 5) })),
          dailyPoints: X.sentimentDaily.length,
          firstPromptScanDays: days.size,
          rivals: X.rivals.map((r) => ({ n: r.c.n, seen: r.seen, of: r.of, share: r.share, top: r.top, alone: r.alone, srcs: r.srcs.length })),
          rivalNames: p.rivals.map((r) => r.n),
          answerSample: p.res.gemini?.text?.slice(0, 160),
          ranking: { days: X.ranking.days, from: X.ranking.from, to: X.ranking.to, brands: X.ranking.brands.map((b) => ({ n: b.n, own: b.own, vis: b.vis, sov: b.sov, pos: b.pos, win: b.win, sent: b.sent, answers: b.answers, pid: !!b.pid })) },
        });
      },
    },
  },
});
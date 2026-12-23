import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { fetchSite, siteSummary } from "@/lib/site-fetch.server";
import { askChatGpt, brandSearchConfigured, readAnswers, writeQuestions } from "@/lib/brand-check.server";

const DAILY_RUNS = 3;

function shape(r) {
  return { id: r.id, url: r.url, brand: r.brand, site: r.site, questions: r.questions, results: r.results, score: r.score, created: r.created_date };
}

// Each account sees only its own checks, inside the workspace they were run from.
export const Route = createFileRoute("/api/brand-check")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const ws = (new URL(request.url).searchParams.get("workspace") || "").slice(0, 80);
        const db = context.getBase44().asServiceRole.entities.BrandCheck;
        const list = await db.filter(ws ? { user_id: user.id, workspace_id: ws } : { user_id: user.id }, "-created_date", 10);
        return Response.json({ checks: list.map(shape) }, { headers: { "cache-control": "no-store" } });
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 4000);
        if (!body || typeof body.url !== "string") return badRequest();
        if (!brandSearchConfigured()) return Response.json({ error: "Web search is not configured yet." }, { status: 503 });
        const ws = typeof body.workspace === "string" ? body.workspace.slice(0, 80) : "";
        const base44 = context.getBase44();
        const db = base44.asServiceRole.entities.BrandCheck;

        // every check spends AI credits, so each account gets a few per day
        if (user.role !== "admin") {
          const since = new Date();
          since.setUTCHours(0, 0, 0, 0);
          const used = await db.filter({ user_id: user.id, created_date: { $gte: since.toISOString() } }, "-created_date", DAILY_RUNS);
          if (used.length >= DAILY_RUNS) return Response.json({ error: `You have used your ${DAILY_RUNS} checks for today. Come back tomorrow.` }, { status: 429 });
        }

        const page = await fetchSite(body.url.slice(0, 2000), "browser");
        if (!page.ok) return Response.json({ error: page.error }, { status: 422 });
        if (page.status >= 400) return Response.json({ error: "unreachable" }, { status: 422 });
        const site = siteSummary(page.body);
        const domain = new URL(page.url).hostname.replace(/^www\./, "");
        const given = typeof body.brand === "string" ? body.brand.trim().slice(0, 60) : "";
        const brand = given || site.name || site.title.split(/\s[|–—\-:]\s/)[0].trim().slice(0, 60) || domain;
        if (!site.title && !site.h1 && !site.description) return Response.json({ error: "empty_site" }, { status: 422 });

        const { questions, model } = await writeQuestions(base44, site, brand, domain).catch(() => ({ questions: null }));
        if (!questions) return Response.json({ error: "We could not prepare the questions. Please try again." }, { status: 502 });
        const answers = await Promise.all(questions.map((q) => askChatGpt(base44, q)));
        if (!answers.some(Boolean)) return Response.json({ error: "ChatGPT did not answer. Please try again in a moment." }, { status: 502 });
        const results = await readAnswers(base44, brand, domain, questions.map((q, i) => ({ q, answer: answers[i] })));
        const ok = results.filter((r) => !r.failed);
        const score = ok.length ? Math.round((ok.filter((r) => r.mentioned).length / ok.length) * 100) : 0;

        const saved = await db.create({ user_id: user.id, workspace_id: ws, url: page.url, brand, site, questions, results, score, question_model: model });
        return Response.json({ check: shape(saved) });
      },
    },
  },
});
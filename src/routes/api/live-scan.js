import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { collect, readSite, shape, trigger, writePrompts } from "@/lib/live-scan.server";

// Onboarding live session. POST {url, brand}: writes the ten questions and starts the three assistants
// (one session per website, reused for 30 minutes). GET: the latest session, with every answer collected so far.
const headers = { "cache-control": "private, no-store" };
const REUSE = 30 * 60 * 1000, DAILY = 6;
export const Route = createFileRoute("/api/live-scan")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const db = context.getBase44().asServiceRole.entities.LiveScan;
        const [run] = await db.filter({ user_id: user.id }, "-created_date", 1);
        if (!run) return Response.json({ scan: null }, { headers });
        if (run.status === "running") {
          const patch = await collect(run);
          if (patch) { await db.update(run.id, patch); Object.assign(run, patch); }
        }
        return Response.json({ scan: shape(run) }, { headers });
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 4000);
        if (!body || typeof body.url !== "string" || !body.url.trim()) return badRequest();
        let url = body.url.trim().slice(0, 300);
        if (!/^https?:\/\//i.test(url)) url = "https://" + url;
        const base44 = context.getBase44(), db = base44.asServiceRole.entities.LiveScan;
        const recent = await db.filter({ user_id: user.id }, "-created_date", DAILY);
        const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
        const same = recent.find((r) => host(r.url) === host(url) && Date.now() - Date.parse(r.created_date) < REUSE && r.status !== "failed");
        if (same) return Response.json({ scan: shape(same) }, { headers });
        const today = recent.filter((r) => Date.now() - Date.parse(r.created_date) < 864e5);
        if (today.length >= DAILY && user.role !== "admin") return Response.json({ error: "Too many sessions today." }, { status: 429 });
        try {
          const info = await readSite(url);
          const brand = (typeof body.brand === "string" && body.brand.trim().slice(0, 60)) || info.site.name || info.domain;
          const prompts = await writePrompts(base44, info, brand);
          const runs = await trigger(prompts, info.lang);
          const run = await db.create({ user_id: user.id, url: info.url, brand, domain: info.domain, lang: info.lang, prompts, runs, answers: [], status: Object.values(runs).some(r=>r.status==='running')?'running':'failed' });
          return Response.json({ scan: shape(run) }, { headers });
        } catch (e) {
          return Response.json({ error: e.message || "The session could not start." }, { status: 502 });
        }
      },
    },
  },
});
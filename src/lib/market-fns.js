import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const DAY = 864e5;
const DOMAIN = /^(?=.{3,120}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const names = (type, code, fallback) => { try { return new Intl.DisplayNames(["en"], { type }).of(code) || fallback; } catch { return fallback; } };

async function member(context, wsId) {
  const [{ membership }, { profileFor }] = await Promise.all([import("@/lib/workspace.server"), import("@/lib/account.server")]);
  const m = await membership(context, context.user, wsId);
  if (!m) throw new Error("Website not found.");
  const profile = await profileFor(context, context.user);
  return { ws: m.workspace, profile };
}

/** Everything the Market page shows, for one website, one analysed domain and one period. */
export const getMarket = createServerFn({ method: "GET" }).middleware([requireUser])
  .validator(z.object({ ws: z.string().min(1).max(64), focus: z.string().max(120).optional(), days: z.union([z.literal(30), z.literal(90)]) }))
  .handler(async ({ context, data }) => {
    const [{ ws, profile }, { siteDomain }, { buildMarket, interventions }] = await Promise.all([
      member(context, data.ws), import("@/lib/home-metrics-payload.server"), import("@/lib/market.server"),
    ]);
    const e = context.getBase44().asServiceRole.entities, now = Date.now();
    const since = new Date(Math.floor(now / DAY) * DAY - 2 * data.days * DAY).toISOString();
    const read = (demo) => e.ScanObservation.filter({ workspace_id: ws.id, is_demo: demo ? true : { $ne: true }, observed_at: { $gte: since } }, "-observed_at", 3000);
    let rows = await read(false), sample = false;
    // demonstration figures are for platform administrators only
    if (!rows.length && context.user.role === "admin") { rows = await read(true); sample = rows.length > 0; }
    const [links, contents] = await Promise.all([
      e.ContentPrompt.filter({ workspace_id: ws.id }, "-created_date", 500),
      e.Content.filter({ workspace_id: ws.id }, "-created_date", 500),
    ]);
    const brand = siteDomain(profile, ws);
    const focus = data.focus && DOMAIN.test(data.focus) ? data.focus : brand;
    const country = (ws.priority_countries || [])[0];
    return buildMarket({
      rows, brand, focus, tracked: ws.tracked_competitors || [], days: data.days, now, sample,
      plans: interventions(links, contents),
      language: names("language", profile?.language || "en", "English"),
      market: country ? names("region", country.toUpperCase(), country.toUpperCase()) : "All markets",
    });
  });

/** Search demand for the website's topics: Google's published volumes when Google has them, nothing invented otherwise. */
export const getDemand = createServerFn({ method: "GET" }).middleware([requireUser])
  .validator(z.object({ ws: z.string().min(1).max(64), topics: z.array(z.string().max(160)).max(5) }))
  .handler(async ({ context, data }) => {
    const [{ ws }, { searchTrends }] = await Promise.all([member(context, data.ws), import("@/lib/search-trends.server")]);
    const vocab = [ws.target_audience, ...(ws.scan_prompts || []), ...data.topics].filter(Boolean).join(" ");
    const t = await searchTrends(ws.priority_countries, vocab);
    const found = t.items.filter((x) => x.matches.length >= 2).slice(0, 3).map((x) => ({ topic: x.title, volume: x.traffic, status: "Data available" }));
    const rest = data.topics.filter((q) => !found.some((f) => f.topic === q)).slice(0, 3 - found.length).map((q) => ({ topic: q, volume: null, status: "Not measured" }));
    return { items: [...found, ...rest], source: t.source, countries: t.countries };
  });
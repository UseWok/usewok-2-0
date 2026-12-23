// Technical AEO/SEO: every issue of the latest site audit, with the agent who owns it and where it stands.
// An issue is "open" while the latest audit still finds it (held when the autopilot or its capability is paused),
// "resolved" once the latest audit no longer finds what the previous one did.
const WHO = { techseo: "orbit", visibility: "atlas", writer: "nova" };
const CAP = { techseo: "technical", visibility: "technical", writer: "website" };
const SEV = { error: 0, warning: 1, notice: 2 };

const item = (i, extra) => ({
  key: i.key, name: i.name || i.key, text: i.text || "", sev: i.sev || "notice", agent: WHO[i.owner] || "orbit",
  urls: (i.urls || []).slice(0, 3), bots: (i.bots || []).slice(0, 4), ...extra,
});

export function buildTechnical({ ws, audits, now, demo }) {
  const [cur, prev] = audits;
  if (!cur) return demo ? sampleTechnical(now) : { sample: false, audit: null, issues: [], pages: [] };
  const off = new Set(ws.capabilities_off || []);
  const before = new Map((prev?.issues || []).map((i) => [i.key, i]));
  const still = new Set((cur.issues || []).map((i) => i.key));
  const open = (cur.issues || []).map((i) => item(i, {
    state: "open", count: i.count || 0, fixed: Math.max(0, (before.get(i.key)?.count || 0) - (i.count || 0)),
    held: !!ws.autopilot_paused || off.has(CAP[i.owner] || "technical"),
  }));
  const resolved = (prev?.issues || []).filter((i) => !still.has(i.key)).map((i) => item(i, { state: "resolved", count: 0, fixed: i.count || 0, held: false }));
  open.sort((a, b) => SEV[a.sev] - SEV[b.sev] || b.count - a.count);
  const meta = new Map((cur.issues || []).map((i) => [i.key, i]));
  const pages = (cur.pages || []).map((p) => ({
    url: p.url, status: p.status ?? null, title: p.title || "",
    errors: (p.flags || []).filter((f) => meta.has(f)).map((f) => ({ key: f, name: meta.get(f).name || f, sev: meta.get(f).sev || "notice" }))
      .sort((a, b) => SEV[a.sev] - SEV[b.sev]),
  })).filter((p) => p.errors.length).sort(byWorst).slice(0, 60);
  return {
    sample: false,
    audit: auditOf(cur, prev),
    issues: [...open, ...resolved],
    pages,
  };
}

const byWorst = (a, b) => SEV[a.errors[0].sev] - SEV[b.errors[0].sev] || b.errors.length - a.errors.length;
const auditOf = (cur, prev) => ({
  domain: cur.domain || "", health: cur.health ?? null, ai: cur.ai_health ?? null, pages: cur.pages_crawled || 0,
  found: cur.pages_found || cur.pages_crawled || 0, crawlers: (cur.crawl || []).length || 54, at: cur.checked_at, prevAt: prev?.checked_at || null,
  checks: (cur.pages_crawled || 0) * 38 + ((cur.crawl || []).length || 54) + 24,
});

function sampleTechnical(now) {
  const at = new Date(now - 3 * 36e5).toISOString(), prevAt = new Date(now - 27 * 36e5).toISOString();
  const s = (key, sev, owner, name, text, state, count, fixed, urls = []) => item({ key, sev, owner, name, text, urls }, { state, count, fixed, held: false });
  return {
    sample: true,
    audit: { domain: "example.com", health: 82, ai: 76, pages: 42, found: 48, crawlers: 54, at, prevAt, checks: 42 * 38 + 78 },
    pages: [
      { url: "https://example.com/pricing", status: 200, title: "Pricing", errors: [{ key: "blocked_ai", name: "Closed to AI search", sev: "error" }, { key: "no_schema", name: "No structured data", sev: "warning" }] },
      { url: "https://example.com/compare", status: 200, title: "Compare", errors: [{ key: "blocked_ai", name: "Closed to AI search", sev: "error" }] },
      { url: "https://example.com/features", status: 200, title: "Features", errors: [{ key: "no_schema", name: "No structured data", sev: "warning" }] },
      { url: "https://example.com/use-cases/agencies", status: 200, title: "Agencies", errors: [{ key: "thin", name: "Under 250 words", sev: "warning" }, { key: "no_schema", name: "No structured data", sev: "warning" }] },
      { url: "https://example.com/about", status: 200, title: "About", errors: [{ key: "thin", name: "Under 250 words", sev: "warning" }] },
    ],
    issues: [
      s("blocked_ai", "error", "visibility", "Pages closed to AI search", "2 pages closed to AI search crawlers", "open", 2, 1, ["/pricing", "/compare"]),
      s("no_schema", "warning", "techseo", "Pages without structured data", "6 pages have no structured data", "open", 6, 3, ["/features", "/integrations", "/blog/ai-search"]),
      s("thin", "warning", "writer", "Pages under 250 words", "3 pages are under 250 words", "open", 3, 0, ["/use-cases/agencies", "/about"]),
      s("http_error", "error", "techseo", "Pages answering with an error", "4 pages answer with an error", "resolved", 0, 4),
      s("no_desc", "warning", "techseo", "Pages without a meta description", "5 pages have no meta description", "resolved", 0, 5),
    ],
  };
}
import { describe, expect, test } from "bun:test";
import { GOALS, SETUP_SCREENS, addKeywords, campaignChecklist, campaignStatus, competitorFrom, hostOf, keywordSuggestions, moveKeyword, setupValid, sortCampaigns } from "./writing-campaigns-rules";

const forty = "x".repeat(40);
const setup = { audience: "Founders of B2B SaaS", countries: ["France"], positioning: "The simple alternative to X" };

describe("campaign status", () => {
  test("ready needs a name, description 40+, 3 keywords and a country (Nov 9 lock)", () => {
    const full = { name: "Agencies", description: forty, keywords: ["a", "b", "c"], countries: ["France"] };
    expect(campaignStatus(full)).toBe("ready");
    expect(campaignStatus({ ...full, description: "x".repeat(39) })).toBe("draft");
    expect(campaignStatus({ ...full, keywords: ["a", "b"] })).toBe("draft");
    expect(campaignStatus({ ...full, name: "  " })).toBe("draft");
    expect(campaignStatus({ ...full, name: "Untitled campaign" })).toBe("draft");
    expect(campaignStatus({ ...full, countries: [] })).toBe("draft");
  });
  test("audience and positioning no longer block ready", () => {
    expect(campaignStatus({ name: "A", description: forty, keywords: ["a", "b", "c"], countries: ["US"], audience: "", positioning: "" })).toBe("ready");
  });
  test("competitor is optional for ready", () => {
    expect(campaignStatus({ name: "A", description: forty, keywords: ["a", "b", "c"], ...setup, competitor: null })).toBe("ready");
  });
  test("paused stays paused even when complete", () => {
    expect(campaignStatus({ status: "paused", name: "A", description: forty, keywords: ["a", "b", "c"], ...setup })).toBe("paused");
  });
});

describe("setup", () => {
  test("website needs a real domain; competitor domain label drops www", () => {
    expect(setupValid("website", { website_url: "yourcompany" })).toBe(false);
    expect(setupValid("website", { website_url: "yourcompany.com" })).toBe(true);
    expect(hostOf("https://www.acme.com/pricing")).toBe("acme.com");
    expect(competitorFrom("https://www.acme.com")).toEqual({ name: "acme.com", url: "https://www.acme.com", domain: "acme.com" });
    expect(competitorFrom("Acme")).toEqual({ name: "Acme", url: null, domain: null });
  });
  test("positioning screen needs 20 characters", () => {
    expect(setupValid("positioning", { positioning: "x".repeat(19) })).toBe(false);
    expect(setupValid("positioning", { positioning: "x".repeat(20) })).toBe(true);
  });
});

describe("keywords", () => {
  test("rejects case-insensitive duplicates and keeps the first casing", () => {
    const r = addKeywords(["SEO Tools"], "seo tools, AI search\nAI Search");
    expect(r.list).toEqual(["SEO Tools", "AI search"]);
    expect(r.duplicates).toBe(2);
  });
  test("stops at 15 keywords", () => {
    const r = addKeywords(Array.from({ length: 14 }, (_, i) => `k${i}`), "a, b");
    expect(r.list).toHaveLength(15);
    expect(r.full).toBe(true);
  });
  test("reorder makes the moved keyword primary", () => {
    expect(moveKeyword(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
  });
  test("suggestions show at most 8 and never repeat chosen keywords", () => {
    const s = keywordSuggestions({ brandName: "UseWok", description: "visibility visibility content agencies founders search engines answers ranking", audience: "founders" }, ["best usewok"]);
    expect(s.length).toBeLessThanOrEqual(8);
    expect(s.map((k) => k.toLowerCase())).not.toContain("best usewok");
  });
});

describe("checklist", () => {
  test("lists failing hard rules under To fix and passes Ready to write when complete", () => {
    expect(campaignChecklist({ name: "A", description: "short", keywords: [], ...setup }).fix.map((r) => r.id)).toEqual(["description", "keywords"]);
    expect(campaignChecklist({ name: "A", description: forty, keywords: ["a", "b", "c"], ...setup }).passed.map((r) => r.id)).toContain("ready");
  });
});

test("sort puts recently used first, never-used last by update date", () => {
  const list = sortCampaigns([{ id: "n1", updated_at: "2026-11-08T10:00:00Z" }, { id: "u1", last_used_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-01T00:00:00Z" }, { id: "n2", updated_at: "2026-11-08T12:00:00Z" }]);
  expect(list.map((c) => c.id)).toEqual(["u1", "n2", "n1"]);
});

describe("seven-question setup", () => {
  test("asks name, website, audience, goal, positioning, markets, competitor in that order", () => {
    expect(SETUP_SCREENS).toEqual(["name", "website", "audience", "goal", "positioning", "countries", "competitor"]);
  });
  test("goal is one of exactly four choices", () => {
    expect(GOALS).toEqual(["Get mentioned by AI", "Rank on Google", "Win vs alternatives", "Explain the product"]);
    expect(setupValid("goal", { goals: ["Rank on Google"] })).toBe(true);
    expect(setupValid("goal", { goals: ["Recruit / trust"] })).toBe(false);
  });
  test("name 1–80 characters, audience at least 8", () => {
    expect(setupValid("name", { name: "x".repeat(81) })).toBe(false);
    expect(setupValid("name", { name: "A" })).toBe(true);
    expect(setupValid("audience", { audience: "Founder" })).toBe(false);
    expect(setupValid("audience", { audience: "Founders" })).toBe(true);
  });
  test("checklist Fix jumps to the matching setup screen", () => {
    const r = campaignChecklist({ name: "A" });
    const q = Object.fromEntries(r.fix.filter((x) => x.step === "setup").map((x) => [x.id, SETUP_SCREENS[x.q]]));
    expect(q).toEqual({ audience: "audience", countries: "countries", positioning: "positioning" });
    expect(SETUP_SCREENS[r.check.find((x) => x.id === "competitor").q]).toBe("competitor");
  });
});

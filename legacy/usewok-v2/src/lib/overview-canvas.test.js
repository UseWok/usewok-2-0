import { describe, expect, it } from "vitest";
import { buildOverviewCanvas, campaignRecords, niceMax, rivalNote } from "./overview-canvas";

const now = new Date("2026-11-07T12:00:00").getTime();

describe("overview canvas figures", () => {
  it("free account shows dashes, never zeros", () => {
    const d = buildOverviewCanvas({ order: null, work: [], scans: [], now });
    expect(d.stats.map((s) => s[1])).toEqual([null, null, null, null, null, null]);
    expect(d.posts.total).toBeNull();
    expect(d.vis.current.every(([, y]) => y === 200)).toBe(true);
  });
  it("paid counts only delivered items and keeps 30 points", () => {
    const work = [
      { id: 1, kind: "Article", phase: "live", done: "2026-11-06T10:00:00" },
      { id: 2, kind: "Article", phase: "scheduled", planned: "2026-11-10" },
      { id: 3, kind: "Social", phase: "live", done: "2026-11-07T09:00:00" },
    ];
    const d = buildOverviewCanvas({ order: { id: "o" }, work, scans: [{ measured_at: "2026-11-01", score: 40 }], now });
    expect(d.stats[0][1]).toBe(1);
    expect(d.stats[1][1]).toBe(1);
    expect(d.stats[3][1]).toBe(40);
    expect(d.posts.days[29]).toBe(1);
    expect(d.vis.current).toHaveLength(30);
    expect(d.vis.previous).toBeNull();
    expect(d.range.label).toBe("Last 30 days");
    expect(d.range.previous).toBe("Previous 30 days");
  });
  it("changing the range changes the figures", () => {
    const work = [
      { id: 1, kind: "Social", phase: "live", done: "2026-11-07T09:00:00" },
      { id: 2, kind: "Social", phase: "live", done: "2026-10-20T09:00:00" },
    ];
    const month = buildOverviewCanvas({ order: { id: "o" }, work, range: { key: "30d" }, now });
    const week = buildOverviewCanvas({ order: { id: "o" }, work, range: { key: "7d" }, now });
    expect(month.posts.total).toBe(2);
    expect(week.posts.total).toBe(1);
    expect(week.range.label).toBe("Last 7 days");
    expect(week.posts.days).toHaveLength(30);
  });
});

describe("campaign records", () => {
  it("lists saved campaigns, each opening its own page", () => {
    const rows = campaignRecords([{ id: "c1", name: "Agencies in Europe", status: "ready", updated_at: "2026-11-08", articles_count: 2, posts_count: 1 }, { id: "c2", name: "", status: "paused" }]);
    expect(rows.map((r) => r.title)).toEqual(["Agencies in Europe", "Untitled campaign"]);
    expect(rows.map((r) => r.status)).toEqual(["Ready", "Paused"]);
    expect(rows[0].to).toBe("/app/campaign/c1");
  });
});

describe("you vs competitor", () => {
  const scans = [
    { measured_at: "2026-11-01T10:00:00", score: 30, competitors: [{ name: "acme.com", score: 45 }] },
    { measured_at: "2026-11-05T10:00:00", score: 34, competitors: [{ name: "other.io", score: 60 }, { name: "acme.com", score: 41 }] },
  ];
  it("without a tracked competitor nothing is compared", () => {
    const d = buildOverviewCanvas({ order: { id: "o" }, scans, now });
    expect(d.rival.tracked).toBe(false);
    expect(d.rival.them.every((v) => v == null)).toBe(true);
  });
  it("uses only the tracked competitor (www and protocol ignored), latest values", () => {
    const d = buildOverviewCanvas({ order: { id: "o" }, scans, now, competitor: { name: "Acme", domain: "www.acme.com" } });
    expect(d.rival.measured).toBe(true);
    expect(d.rival.latestYou).toBe(34);
    expect(d.rival.latestThem).toBe(41);
    expect(d.rival.them[29]).toBe(41);
  });
  it("a tracked competitor never measured shows no comparison", () => {
    const d = buildOverviewCanvas({ order: { id: "o" }, scans, now, competitor: { name: "nobody.dev", domain: "nobody.dev" } });
    expect(d.rival.tracked).toBe(true);
    expect(d.rival.measured).toBe(false);
    expect(d.rival.latestThem).toBeNull();
  });
});

describe("posts per day previous period", () => {
  it("counts the previous window per slot and keeps live counts from delivered posts", () => {
    const work = [
      { id: 1, kind: "Social", phase: "live", done: "2026-11-07T09:00:00" },
      { id: 2, kind: "Social", phase: "live", done: "2026-10-08T09:00:00" },
      { id: 3, kind: "Social", phase: "scheduled", planned: "2026-11-07T09:00:00" },
    ];
    const d = buildOverviewCanvas({ order: { id: "o" }, work, now });
    expect(d.posts.total).toBe(1);
    expect(d.posts.previous).toBe(1);
    expect(d.posts.prevDays.reduce((a, b) => a + b, 0)).toBe(1);
    expect(d.posts.prevDays[29]).toBe(1);
    expect(d.stats[1][1]).toBe(2);
  });
});

describe("you vs competitor figure", () => {
  it("shows your latest AI Visibility share even before the competitor is measured", () => {
    const now = new Date("2026-11-08T12:00:00").getTime();
    const d = buildOverviewCanvas({ order: { id: "o" }, scans: [{ measured_at: "2026-11-05T10:00:00", score: 34, competitors: [] }], now, competitor: { name: "nobody.dev", domain: "nobody.dev" } });
    expect(d.rival.latestYou).toBe(34);
    expect(d.rival.latestThem).toBeNull();
  });
});

describe("you vs competitor empty note", () => {
  it("asks to track a competitor when none is tracked", () => {
    expect(rivalNote({ tracked: false, you: [], them: [] })).toBe("Track one competitor to compare");
  });
  it("is hidden as soon as any bar is above zero, even before the competitor is measured", () => {
    expect(rivalNote({ tracked: true, you: [0, 12, null], them: [null, null, null] })).toBeNull();
    expect(rivalNote({ tracked: true, you: [0, 0], them: [0, 5] })).toBeNull();
  });
  it("says no comparison data when every value in the period is zero", () => {
    expect(rivalNote({ tracked: true, you: [0, null], them: [null, 0] })).toBe("No comparison data in this period");
  });
});

describe("chart 2 axis top (niceMax)", () => {
  it("is 1 when every value is zero", () => { expect(niceMax(0, 0, null)).toBe(1); });
  it("rounds up to a round number at least the largest value", () => {
    expect(niceMax(33, 12)).toBe(50);
    expect(niceMax(20)).toBe(20);
    expect(niceMax(21)).toBe(25);
    expect(niceMax(0.4)).toBe(0.5);
  });
});

import { describe, expect, test } from "bun:test";
import { cumulativeSeries } from "./work-items.js";

const start = "2026-10-01T00:00:00Z";
const day = (n) => new Date(Date.parse(start) + (n - 1) * 86400000 + 3600000).toISOString();

describe("cumulative progress", () => {
  test("a free workspace without activity has a real zero-data series", () => {
    const s = cumulativeSeries([], null);
    expect(s).toHaveLength(10);
    expect(s.every((d) => d.value === 0 && d.planned === 0)).toBe(true);
  });
  test("delivered counts only items with a real done date, cumulatively", () => {
    const work = [{ planned: day(1), done: day(2) }, { planned: day(3), done: day(3) }, { planned: day(5), done: null }];
    const s = cumulativeSeries(work, start, Date.parse(day(4)));
    expect(s[0].value).toBe(0);
    expect(s[1].value).toBe(1);
    expect(s[3].value).toBe(2);
  });
  test("on day 3 the chart shows exactly days 1 to 3, never future days", () => {
    const work = [{ planned: day(1) }, { planned: day(9) }];
    const s = cumulativeSeries(work, start, Date.parse(day(3)));
    expect(s.map((d) => d.date)).toEqual(["Day 1", "Day 2", "Day 3"]);
  });
  test("a submitted directory counts as delivered on the day it was submitted", () => {
    const s = cumulativeSeries([{ planned: day(1), done: day(2) }], start, Date.parse(day(2)));
    expect(s[1].value).toBe(1);
  });
});

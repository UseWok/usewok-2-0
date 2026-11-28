import { test, expect } from "bun:test";
import { buildThreeDayMomentum, niceCeiling, niceTicks } from "./impact-momentum.js";
const now = new Date(2026, 8, 25, 12);
const at = (d) => new Date(2026, 8, d, 10).toISOString();
test("first scan today: zero baseline then the real score", () => {
  const r = buildThreeDayMomentum([{ scanned_at: at(25), score: 35 }], now);
  expect(r.map((p) => p.value)).toEqual([0, 0, 35]);
});
test("the day after the only scan returns to zero", () => {
  const r = buildThreeDayMomentum([{ scanned_at: at(24), score: 30 }], now);
  expect(r.map((p) => p.value)).toEqual([0, 30, 0]);
});
test("a scan outside the window leaves a zero line", () => {
  const r = buildThreeDayMomentum([{ scanned_at: at(20), score: 20 }, { scanned_at: at(25), score: 50 }], now);
  expect(r.map((p) => p.value)).toEqual([0, 0, 50]);
});
test("empty", () => expect(buildThreeDayMomentum([], now)).toEqual([]));
test("ceilings", () => {
  expect(niceCeiling(0)).toBe(10); expect(niceCeiling(8)).toBe(10); expect(niceCeiling(20)).toBe(25);
  expect(niceCeiling(35)).toBe(50); expect(niceCeiling(74)).toBe(100); expect(niceCeiling(100)).toBe(250);
  expect(niceCeiling(800)).toBe(1000); expect(niceTicks(100)).toEqual([0, 33, 67, 100]);
});

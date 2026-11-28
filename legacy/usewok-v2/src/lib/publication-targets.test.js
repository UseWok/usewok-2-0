import { describe, expect, it } from "bun:test";
import { publicationCounts, publicationPlan } from "../../supabase/functions/_shared/publication-targets.js";

describe("article publication split", () => {
  it("puts 60% of 18 articles on UseWok and Substack slightly ahead of Medium and Hashnode", () => {
    expect(publicationCounts(18)).toEqual({ usewok: 11, substack: 3, medium: 2, hashnode: 2 });
  });
  it("always adds up to the purchased quantity", () => {
    for (const n of [1, 4, 10, 18, 30]) {
      const c = publicationCounts(n);
      expect(c.usewok + c.substack + c.medium + c.hashnode).toBe(n);
      expect(publicationPlan(n)).toHaveLength(n);
    }
  });
  it("never puts Substack behind Medium or Hashnode", () => {
    for (let n = 1; n <= 40; n++) {
      const c = publicationCounts(n);
      expect(c.substack).toBeGreaterThanOrEqual(c.medium);
      expect(c.substack).toBeGreaterThanOrEqual(c.hashnode);
    }
  });
  it("spreads the 18 destinations instead of grouping them", () => {
    const plan = publicationPlan(18);
    expect(plan.filter((d) => d === "usewok")).toHaveLength(11);
    expect(plan.slice(0, 6).filter((d) => d !== "usewok").length).toBeGreaterThan(0);
  });
});

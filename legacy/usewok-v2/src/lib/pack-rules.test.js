import { describe, expect, it } from "bun:test";
import { PACKS, accountPackCents, isLegacyOrder, upgradeCents } from "../../supabase/functions/_shared/pack-rules.js";
import { PACK_CATALOG, packsForAccount } from "./pack-catalog.js";

it("Growth costs $89", () => expect(PACKS.growth.cents).toBe(8900));
it("All-in costs $199", () => expect(PACKS.allin.cents).toBe(19900));
it("Bundle costs $349", () => expect(PACKS.bundle.cents).toBe(34900));
it("public catalog matches server prices and struck-through values", () => {
  expect(PACK_CATALOG.map((p) => [p.price * 100, p.compareAt])).toEqual([[8900, 129], [19900, 299], [34900, 499]]);
  for (const p of PACK_CATALOG) expect(PACKS[p.code].cents).toBe(p.price * 100);
});

describe("pack upgrade prorata", () => {
  it("Growth to All-in costs $110", () => expect(upgradeCents("growth", "allin")).toBe(11000));
  it("Growth to Bundle costs $260", () => expect(upgradeCents("growth", "bundle")).toBe(26000));
  it("All-in to Bundle costs $150", () => expect(upgradeCents("allin", "bundle")).toBe(15000));
  it("never downgrades or rebuys the current pack", () => {
    expect(upgradeCents("bundle", "allin")).toBeNull();
    expect(upgradeCents("allin", "allin")).toBeNull();
  });
});

describe("existing paid workspaces keep their original grid", () => {
  it("orders before the cutover are legacy", () => {
    expect(isLegacyOrder("2026-10-20T10:00:00Z")).toBe(true);
    expect(isLegacyOrder("2026-11-03T10:00:00Z")).toBe(false);
  });
  it("legacy Growth to All-in stays $60", () => expect(upgradeCents("growth", "allin", true)).toBe(6000));
  it("legacy All-in to Bundle stays $50", () => expect(upgradeCents("allin", "bundle", true)).toBe(5000));
});

describe("single-pack account offer", () => {
  const id = "85ad63b1-14c0-4fad-990c-3b72567ef56d";
  it("this account pays $89 for Growth", () => expect(accountPackCents(id, "growth")).toBe(8900));
  it("this account cannot buy All-in or Bundle", () => {
    expect(accountPackCents(id, "allin")).toBeNull();
    expect(accountPackCents(id, "bundle")).toBeNull();
  });
  it("other accounts keep the standard grid", () => expect(accountPackCents("00000000-0000-0000-0000-000000000000", "growth")).toBeUndefined());
  it("this account sees one pack at the same price", () => {
    const packs = packsForAccount(id);
    expect(packs.map((p) => [p.code, p.price * 100])).toEqual([["growth", accountPackCents(id, "growth")]]);
  });
});

import { describe, expect, test } from "bun:test";
import { reserveCents, wiseBatchCsv } from "./affiliate-payouts.js";

describe("affiliate payouts", () => {
  test("bank payout becomes one Wise batch line in dollars", () => {
    const csv = wiseBatchCsv([{ method: "bank", amount_cents: 6000, detail: { holder: "Jane Doe", iban: "FR7612345678901234567890123", swift: "BNPAFRPP", currency: "EUR", address_country: "FR", city: "Paris", street: "1 rue A", postal: "75001" } }], new Date("2026-12-01"));
    const [, line] = csv.split("\n");
    expect(line).toBe("Jane Doe,,UseWok affiliate Dec 2026,PERSON,USD,60.00,USD,EUR,FR7612345678901234567890123,BNPAFRPP,FR,Paris,1 rue A,75001");
  });

  test("Wise payout uses the recipient email", () => {
    const csv = wiseBatchCsv([{ method: "wise", amount_cents: 5000, detail: { name: "Li, Wei", email: "li@x.com" } }], new Date("2026-12-01"));
    expect(csv.split("\n")[1].startsWith('"Li, Wei",li@x.com,')).toBe(true);
  });

  test("Stripe reserve adds held, unlocked, open, disputed and under-review money", () => {
    expect(reserveCents({ hold_cents: 4000, ready_cents: 2000, open_cents: 6000, disputed_cents: 2000, review_cents: 2000 })).toBe(16000);
  });
});

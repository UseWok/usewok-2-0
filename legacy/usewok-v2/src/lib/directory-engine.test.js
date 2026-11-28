import { describe, expect, test } from "bun:test";
import { ENGINE_MODEL, extractVerification, fallbackFounder, fitDescription, inventoryReport, judgeImage, launchGate, loopState, validSocial } from "../../supabase/functions/_shared/directory-engine.js";

const open = { engineEnabled: true, validated: true, credentials: { ready: true }, inventoryStatus: "ready", manual: false };

describe("directory engine gates", () => {
  test("a directory that is not validated (grey dot) never launches", () => {
    expect(launchGate({ ...open, validated: false })).toEqual({ ok: false, reason: "not_validated" });
  });
  test("nothing launches before the client research is ready", () => {
    expect(launchGate({ ...open, inventoryStatus: "researching" }).reason).toBe("inventory_not_ready");
  });
  test("manual directories (Clapstorm, WebCatalog) never launch, even when validated", () => {
    expect(launchGate({ ...open, manual: true }).reason).toBe("manual_directory");
  });
  test("a missing secret blocks the launch", () => {
    expect(launchGate({ ...open, credentials: { ready: false } }).reason).toBe("missing_secret");
  });
  test("pausing the engine blocks everything", () => {
    expect(launchGate({ ...open, engineEnabled: false }).reason).toBe("engine_paused");
  });
  test("all gates open launches", () => {
    expect(launchGate(open).ok).toBe(true);
  });
  test("the engine uses Luna 6", () => {
    expect(ENGINE_MODEL).toBe("gpt-6-luna");
  });
});

describe("research quality rules", () => {
  test("500-character descriptions must be 440 to 500 characters", () => {
    expect(fitDescription("a".repeat(300))).toBeNull();
    expect(fitDescription("a".repeat(470))?.length).toBe(470);
    const long = `${"Word ".repeat(90).trim()}. ${"More ".repeat(30).trim()}.`;
    const fitted = fitDescription(long);
    expect(fitted === null || (fitted.length <= 500 && fitted.length >= 440)).toBe(true);
  });
  test("a founder not found publicly gets the same American name on every rerun", () => {
    expect(fallbackFounder("Acme")).toBe(fallbackFounder("Acme"));
    expect(fallbackFounder("Acme").split(" ").length).toBe(2);
  });
  test("a bad logo is never kept", () => {
    expect(judgeImage("logo", { width: 32, height: 32 }, 4000).ok).toBe(false);
    expect(judgeImage("logo", null, 4000).ok).toBe(false);
    expect(judgeImage("logo", { width: 512, height: 512 }, 20000).ok).toBe(true);
  });
  test("a blank screenshot is rejected", () => {
    expect(judgeImage("screenshot", { width: 1440, height: 900 }, 5000).ok).toBe(false);
  });
  test("only real profile URLs are kept", () => {
    expect(validSocial("x", "https://x.com/usewok")).toBe("https://x.com/usewok");
    expect(validSocial("x", "https://x.com/intent/tweet?text=hi")).toBeNull();
    expect(validSocial("linkedin_company", "https://www.linkedin.com/company/usewok/")).toBe("https://www.linkedin.com/company/usewok");
  });
  test("a research file without founder or mailbox is not ready", () => {
    const inv = { company_name: "Acme", website_url: "https://acme.com", data: { tagline: "t", short_description: "s", descriptions_500: ["a", "b", "c"] }, mailbox: {} };
    expect(inventoryReport(inv).ready).toBe(false);
    expect(inventoryReport({ ...inv, data: { ...inv.data, founder: { name: "Jane Doe" } }, mailbox: { address: "acme@usewok.com" } }).ready).toBe(true);
  });
});

describe("browser agent safety", () => {
  test("six identical actions without page change stop the run", () => {
    const h = Array.from({ length: 6 }, () => ({ action: "click", index: 4, changed: false }));
    expect(loopState(h)).toBe("stuck");
    expect(loopState(h.slice(0, 3))).toBe("warn");
  });
  test("verification codes are read from the mail", () => {
    const out = extractVerification("Your verification code is 482913. Or open https://site.com/verify?token=abc");
    expect(out.codes).toContain("482913");
    expect(out.links[0]).toContain("verify");
  });
});

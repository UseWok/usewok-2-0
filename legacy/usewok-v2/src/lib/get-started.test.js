import { describe, expect, test } from "bun:test";
import { deriveChecklist, checklistSignals, feedbackQuestion, STEPS } from "./get-started";

describe("deriveChecklist", () => {
  test("five steps in the owner's order", () => {
    expect(STEPS.map((s) => s.title)).toEqual(["Finish your campaign", "Choose your design", "Create your first article", "Connect your accounts", "Create your affiliate page"]);
    const result = deriveChecklist({ signals: {}, stored: [] });
    expect(result.total).toBe(5);
    expect(result.next.id).toBe("campaign");
  });

  test("exact sentences under the article and accounts steps", () => {
    expect(STEPS[2].hint).toBe("Your first article is free.");
    expect(STEPS[3].hint).toBe("Post to X, LinkedIn, and Mastodon from here.");
  });

  test("a stored completion never satisfies a real-state step", () => {
    const result = deriveChecklist({ signals: {}, stored: [{ step: "article", completed_at: "2026-10-31T09:00:00Z" }] });
    expect(result.items.find((i) => i.id === "article").done).toBe(false);
  });

  test("affiliate step completes from its stored visit", () => {
    const result = deriveChecklist({ signals: {}, stored: [{ step: "referral_link", completed_at: "2026-10-31T09:00:00Z" }] });
    expect(result.items.find((i) => i.id === "referral_link").done).toBe(true);
  });

  test("dismissal is read from stored rows", () => {
    expect(deriveChecklist({ signals: {}, stored: [{ step: "_panel", dismissed: true }] }).dismissed).toBe(true);
  });
});

describe("checklistSignals", () => {
  test("campaign done only when a campaign is Ready", () => {
    expect(checklistSignals({ campaigns: [{ status: "draft" }] }).hasReadyCampaign).toBe(false);
    expect(checklistSignals({ campaigns: [{ status: "ready" }] }).hasReadyCampaign).toBe(true);
  });
  test("an idea row or an empty draft is not a first article", () => {
    expect(checklistSignals({ items: [{ kind: "article", status: "idea", body: "x" }, { kind: "article", status: "draft", body: " " }] }).hasArticle).toBe(false);
    expect(checklistSignals({ items: [{ kind: "article", status: "ready", body: "Text" }] }).hasArticle).toBe(true);
  });
  test("accounts step completes only when X, LinkedIn and Mastodon are all connected", () => {
    const on = (n) => ({ network: n, connected: true });
    expect(checklistSignals({ social: [] }).hasSocial).toBe(false);
    expect(checklistSignals({ social: [on("x")] }).hasSocial).toBe(false);
    expect(checklistSignals({ social: [on("x"), on("linkedin")] }).hasSocial).toBe(false);
    expect(checklistSignals({ social: [on("x"), on("linkedin"), { network: "mastodon", connected: false }] }).hasSocial).toBe(false);
    expect(checklistSignals({ social: [on("x"), on("x"), on("linkedin")] }).hasSocial).toBe(false);
    expect(checklistSignals({ social: [on("x"), on("linkedin"), on("mastodon")] }).hasSocial).toBe(true);
  });
  test("the design step completes only from a saved blog setup", () => {
    expect(checklistSignals({ blog: { setup_completed_at: "2026-11-08T16:00:00Z" } }).hasBlog).toBe(true);
    expect(checklistSignals({ blog: { setup_completed_at: null } }).hasBlog).toBe(false);
  });
});

describe("feedbackQuestion", () => {
  test("each rating has its exact adaptive question", () => {
    expect(feedbackQuestion(1)).toBe("What's incorrect or missing?");
    expect(feedbackQuestion(5)).toBe("What worked especially well?");
  });
});

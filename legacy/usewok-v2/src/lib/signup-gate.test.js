import { describe, expect, it } from "bun:test";
import { signupNeedsQuestionnaire } from "./signup-gate";

const store = (v) => ({ getItem: () => v });

describe("signup questionnaire gate", () => {
  it("blocks a standard signup without a finished questionnaire", () => {
    expect(signupNeedsQuestionnaire("?next=%2Fapp", store(null))).toBe(true);
    expect(signupNeedsQuestionnaire("", store("analysis"))).toBe(true);
  });
  it("allows signup once the questionnaire is finished", () => {
    expect(signupNeedsQuestionnaire("?next=%2Fapp", store("results"))).toBe(false);
  });
  it("keeps invitation links working", () => {
    expect(signupNeedsQuestionnaire("?next=%2Finvite%2Fabc", store(null))).toBe(false);
  });
});

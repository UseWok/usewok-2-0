import { expect, test } from "bun:test";
import { questionnairePayload, recoverQuestionnaire } from "./questionnaire-recovery";
const answers = { url: "https://acme.com", brandName: "Acme", priority: "Get more visitors", audience: "Companies", market: "France", channels: ["Google Search"] };
test("questionnaire company is bound to the authenticated account automatically", () => {
  const data = questionnairePayload("verified-user", JSON.stringify(answers));
  expect(data.user_id).toBe("verified-user"); expect(data.brand_name).toBe("Acme"); expect(data.brand_url).toBe("https://acme.com");
  expect(data.objective).toBe("Get more visitors"); expect(data.target_market).toBe("France");
});
test("invalid questionnaire data creates no workspace identity", () => {
  for (const value of ["broken", "[]", '{}', JSON.stringify({ url: "javascript:alert(1)" })]) expect(questionnairePayload("owner", value)).toBeNull();
  expect(questionnairePayload(null, answers)).toBeNull();
});
test("existing company is never replaced by browser answers", async () => {
  let writes = 0;
  const client = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { brand_url: "https://existing.com" } }) }) }), upsert: () => { writes++; } }) };
  expect(await recoverQuestionnaire(client, "owner", { getItem: () => JSON.stringify(answers) })).toBe(false);
  expect(writes).toBe(0);
});
test("missing company is saved once with the questionnaire answers", async () => {
  let saved;
  const client = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }), upsert: async (payload) => { saved = payload; return { error: null }; } }) };
  expect(await recoverQuestionnaire(client, "owner", { getItem: () => JSON.stringify(answers) })).toBe(true);
  expect(saved.brand_name).toBe("Acme"); expect(saved.answers).toEqual(answers); expect(saved.user_id).toBe("owner");
});
test("failed company save is not reported as successful", async () => {
  const client = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }), upsert: async () => ({ error: new Error("save failed") }) }) };
  await expect(recoverQuestionnaire(client, "owner", { getItem: () => JSON.stringify(answers) })).rejects.toThrow("save failed");
});
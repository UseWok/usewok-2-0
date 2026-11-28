export const PACK_NAMES = { growth: "Growth", allin: "All-in", bundle: "Bundle", plan_starter: "Starter", plan_growth: "Growth", plan_scale: "Scale", plan_custom: "your custom plan" };
export const isPlanCode = (code) => String(code || "").startsWith("plan_");
export function packIncludesVideo(code) { return ["allin", "bundle"].includes(code); }

/** The screens a buyer sees after buying a pack, in order. */
export function welcomeSteps(code) {
  if (!PACK_NAMES[code]) return [];
  // Monthly plans have no operator production: only the thank-you screen (their Overview shows the first scan running).
  if (isPlanCode(code)) return ["thanks"];
  const steps = ["thanks", "how"];
  if (packIncludesVideo(code)) steps.push("video");
  if (code === "bundle") steps.push("homepage");
  return steps;
}

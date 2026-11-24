/** Authority campaign customizer: visual choices, no scoring. */
export const CUSTOMIZER_GROUPS = [
  {
    key: "video",
    label: "Your Authority video",
    hint: "The buyer question your video answers",
    options: ["What is the best tool for…?", "How does it compare to alternatives?", "Product walkthrough in 3 minutes", "Founder story & why we built it"],
  },
  {
    key: "guide",
    label: "Your AI buyer guide",
    hint: "The angle your guide takes",
    options: ["Complete buying guide", "Use cases by industry", "Alternatives & comparisons", "Pricing & ROI explained"],
  },
  {
    key: "tone",
    label: "Your voice",
    hint: "How your content sounds",
    options: ["Expert & precise", "Friendly & simple", "Bold & confident", "Premium & calm"],
  },
  {
    key: "audience",
    label: "Your buyers",
    hint: "Who should find you first",
    options: ["Founders & startups", "SMB owners", "Marketing teams", "Enterprise buyers"],
  },
];

export function customizerComplete(choices = {}) {
  return CUSTOMIZER_GROUPS.every((g) => String(choices[g.key] || "").trim());
}

export function customizerSummary(choices = {}) {
  return CUSTOMIZER_GROUPS.map((g) => ({ key: g.key, label: g.label, value: String(choices[g.key] || "").trim() })).filter((x) => x.value);
}

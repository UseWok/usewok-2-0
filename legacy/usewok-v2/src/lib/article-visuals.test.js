import { expect, test } from "bun:test";
import { outline, validatePlan, insertVisuals, numbersSupported, visualPrompt, fitPrompt, modulesFor, PROMPT_LIMIT } from "../../supabase/functions/_shared/article-visuals.ts";
import { VISUAL_CONTRACT, VISUAL_MODULES } from "../../supabase/functions/_shared/article-visual-prompts.js";
import { existsSync, readFileSync } from "node:fs";
const BRIEF = "/mnt/user-uploads/pasted-2.md";

const para = (n) => Array.from({ length: n }, (_, i) => `Sentence ${i} explains the method in plain words.`).join(" ");
const md = ["Updated November 2026", "", "Intro answers the title. " + para(5),
  "", "## How does the audit work?", "", para(20), "", "1. Crawl the site", "2. Compare 3 engines",
  "", "## Which option fits?", "", para(20), "", "## What to measure", "", para(20), "40% of answers cite sources.",
  "", "## Next steps", "", para(20), "", "## FAQ", "", "### Is it fast?", "", "Yes."].join("\n");

test.skipIf(!existsSync(BRIEF))("module prompts and contract are stored verbatim", () => {
  const src = readFileSync(BRIEF, "utf8");
  expect(src.includes(VISUAL_CONTRACT)).toBe(true);
  expect(Object.keys(VISUAL_MODULES)).toHaveLength(9);
  for (const m of Object.values(VISUAL_MODULES)) expect(src.includes(m.prompt)).toBe(true);
});

test("outline gives stable ids and stops at the FAQ", () => {
  const s = outline(md);
  expect(s.map((x) => x.id)).toEqual(["s1", "s2", "s3", "s4"]);
  expect(s.some((x) => /faq/i.test(x.heading))).toBe(false);
});

test("numbers must exist in the article", () => {
  expect(numbersSupported(["40% cite sources"], md)).toBe(true);
  expect(numbersSupported(["73% cite sources"], md)).toBe(false);
});

test("plan keeps 2 images when fewer than five substantial sections, distinct modules and anchors", () => {
  const sections = outline(md);
  const v = (id, module, text = ["Crawl the site", "Compare 3 engines"]) => ({ section_id: id, module, facts: ["The audit crawls the site."], display_text: text, fields: {} });
  const plan = validatePlan({ visuals: [v("s1", "process"), v("s1", "comparison"), v("s2", "process"), v("s3", "dashboard", ["40% cite sources", "Answers"]), v("s4", "action")] }, sections, md);
  expect(plan).toHaveLength(2);
  expect(plan.map((p) => p.module)).toEqual(["process", "dashboard"]);
  expect(validatePlan({ visuals: [v("s2", "evidence", ["99% of brands", "Answers"])] }, sections, md)).toHaveLength(0);
});

test("never more than 2 body images, even for long articles (cover + 2)", () => {
  const long = Array.from({ length: 6 }, (_, i) => `## Section ${i + 1}\n\n${"The audit crawls the site and compares engines. ".repeat(20)}`).join("\n\n");
  const sections = outline(long);
  const mods = ["process", "dashboard", "comparison", "action", "evidence"];
  const plan = validatePlan({ visuals: sections.slice(0, 5).map((s, i) => ({ section_id: s.id, module: mods[i], facts: ["The audit crawls the site."], display_text: ["Crawl the site", "Compare engines"], fields: {} })) }, sections, long);
  expect(plan.length).toBeLessThanOrEqual(2);
});

test("insertion goes at the end of the anchored section and regeneration replaces, never duplicates", () => {
  const sections = outline(md);
  const [p] = validatePlan({ visuals: [{ section_id: "s1", module: "process", facts: ["x"], display_text: ["Crawl the site", "Compare 3 engines"] }] }, sections, md);
  const once = insertVisuals(md, [{ ...p, status: "ready", url: "https://img.test/a.jpg" }]);
  const lines = once.split("\n"); const at = lines.findIndex((l) => l.includes("a.jpg"));
  expect(lines.slice(at + 1).find((l) => l.trim())).toBe("## Which option fits?");
  expect(lines[at - 2]).toBe("2. Compare 3 engines");
  const twice = insertVisuals(once, [{ ...p, status: "ready", url: "https://img.test/b.jpg" }], ["https://img.test/a.jpg"]);
  expect(twice.includes("a.jpg")).toBe(false);
  expect(twice.match(/uw-visual-1/g)).toHaveLength(1);
});

test("final prompt contains the theme prompt verbatim, the module and only filled placeholders for given data", async () => {
  const { COVER_DESIGNS } = await import("../../supabase/functions/_shared/cover-designs.js");
  const sections = outline(md);
  const [p] = validatePlan({ visuals: [{ section_id: "s1", module: "process", facts: ["The audit crawls the site."], display_text: ["Crawl the site", "Compare 3 engines"], fields: { PROCESS_TITLE: "How the audit works" } }] }, sections, md);
  for (const d of Object.keys(COVER_DESIGNS)) {
    const prompt = visualPrompt(d, p, { title: "T", brand: "B", section: sections[0].text });
    expect(prompt.includes(COVER_DESIGNS[d].prompt)).toBe(true);
    expect(prompt.includes("Process title: How the audit works")).toBe(true);
    expect(/\{\{[A-Z_]+\}\}/.test(prompt.replace(COVER_DESIGNS[d].prompt, ""))).toBe(false);
  }
});

test("each theme keeps at least 8 of the 9 modules available", async () => {
  const { COVER_DESIGNS } = await import("../../supabase/functions/_shared/cover-designs.js");
  for (const d of Object.keys(COVER_DESIGNS)) expect(modulesFor(d).length).toBeGreaterThanOrEqual(8);
  expect(modulesFor("architectural")).toHaveLength(9);
});

test("every theme × module instruction fits the 32,000-character image limit with full owner prompts", async () => {
  const { COVER_DESIGNS } = await import("../../supabase/functions/_shared/cover-designs.js");
  // A typical plan: six facts, ten short labels, a one-sentence objective and takeaway, an 80-character title.
  const big = { index: 1, section_id: "s1", anchor: "How does the audit work?", position: 0.2, module: "process", secondary: null, objective: "o".repeat(200), takeaway: "t".repeat(150), facts: Array(6).fill("f".repeat(150)), display_text: Array(10).fill("d".repeat(30)), fields: {}, structure: "s".repeat(200), alt: "a", status: "planned" };
  for (const d of Object.keys(COVER_DESIGNS)) for (const m of modulesFor(d)) {
    const p = fitPrompt(d, { ...big, module: m }, { title: "T".repeat(80), brand: "Brand", section: "x".repeat(3000) }, "\nA PREVIOUS ATTEMPT WAS REJECTED FOR: " + "i".repeat(500));
    expect(p).not.toBeNull();
    expect(p.length).toBeLessThanOrEqual(PROMPT_LIMIT);
    expect(p.includes(COVER_DESIGNS[d].prompt) && p.includes(VISUAL_MODULES[m].prompt.split("{{")[0])).toBe(true);
  }
});

test("image checker accepts the module field rows the image is asked to show", async () => {
  const { checkMessages, approvedText } = await import("../../supabase/functions/_shared/article-visuals.ts");
  const v = { display_text: ["Symptom", "Action"], fields: { SYMPTOMS: "One isolated new mention; Sudden drop after prompt revision", CORRECTIVE_ACTIONS: "Wait two weeks" }, facts: ["x"], structure: "", objective: "" };
  expect(approvedText(v)).toEqual(["Symptom", "Action", "One isolated new mention", "Sudden drop after prompt revision", "Wait two weeks"]);
  expect(checkMessages(v, "data:,")[1].content[0].text).toContain("- Sudden drop after prompt revision");
});

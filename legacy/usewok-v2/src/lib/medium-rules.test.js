import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { MEDIUM_START_GAP_MS, MEDIUM_TEMPLATE, buildMediumPrompt, existingDraftBlock, isValidMediumPublicUrl, mediumMarkdown, mediumOutcome } from "../../supabase/functions/_shared/medium-rules.js";

let file = [];
try { file = readFileSync("/mnt/user-uploads/migration-medium-x-2026-11-18.md", "utf8").split("\n"); } catch { /* the owner file is only present in the workspace */ }

test("default template is the file's text, unchanged", () => {
  if (file.length > 100) expect(MEDIUM_TEMPLATE).toBe(file.slice(13, 98).join("\n"));
  expect(MEDIUM_TEMPLATE.startsWith("MISSION — PUBLIER UN ARTICLE SUR MEDIUM")).toBe(true);
});
test("sponsor line names the client, never Omphalis", () => {
  const p = buildMediumPrompt({ sourceUrl: "https://read.usewok.com/s", title: "Hello", sponsor: "Acme", draftUrl: "https://medium.com/p/abc123/edit" });
  expect(p.includes("Omphalis")).toBe(false);
  expect(p.includes("« Paid content commissioned by Acme. »")).toBe(true);
  expect(p.includes('TITRE = "Hello"')).toBe(true);
});
test("draft prefix only for a real Medium edit URL, suffix always", () => {
  expect(existingDraftBlock("https://medium.com/p/import")).toBe("");
  const p = buildMediumPrompt({ sourceUrl: "s", title: "T", sponsor: "Acme" });
  expect(p.startsWith("MISSION")).toBe(true);
  expect(p.includes("MODE REPUBLICATION — REMPLACER UNE VERSION NON CONFORME")).toBe(true);
  expect(p.includes("Delete story")).toBe(true); // owner decision: deletions as in the file
});
test("import, editor, draft and sign-in pages are never a publication", () => {
  expect(isValidMediumPublicUrl("https://medium.com/@usewok/why-ai-ignores-you-1a2b3c")).toBe(true);
  for (const u of ["https://medium.com/p/import", "https://medium.com/p/1a2b3c/edit", "https://medium.com/m/signin", "https://medium.com/me/stories/drafts"]) expect(isValidMediumPublicUrl(u)).toBe(false);
  expect(mediumOutcome({ success: true, final_url: "https://medium.com/p/1a2b3c/edit" }).status).toBe("FAILED");
});
test("Medium's 24-hour limit keeps the draft for the next window", () => {
  expect(mediumOutcome({ success: false, stage: "PUBLISH_LIMIT", draft_url: "https://medium.com/p/x/edit" }).status).toBe("PUBLISH_LIMIT");
  expect(mediumOutcome({ success: false, message: "You reached the 24-hour publication limit" }).status).toBe("PUBLISH_LIMIT");
  expect(mediumOutcome({ success: false, stage: "AUTH_REQUIRED" }).status).toBe("AUTH_REQUIRED");
});
test("two Medium sessions start at least 15 minutes apart", () => { expect(MEDIUM_START_GAP_MS).toBe(15 * 60000); });
test("sponsorship is the very first paragraph, plain text, sources as « Libellé : URL »", () => {
  const md = mediumMarkdown({ title: "Why AI ignores you", brand: "Acme", body: "# Why AI ignores you\n\n**Paid content commissioned by Old.**\n\nIntro text.\n\n## Sources\n\n- [Google guide](https://developers.google.com/x)" });
  expect(md.split("\n\n")[0]).toBe("Paid content commissioned by Acme.");
  expect(md.includes("Old")).toBe(false);
  expect(md.includes("Google guide : https://developers.google.com/x")).toBe(true);
  expect(md.includes("# Why AI ignores you")).toBe(false);
});

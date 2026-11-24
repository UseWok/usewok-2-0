import { expect, test } from "bun:test";
import { cleanupApproved } from "../../supabase/functions/_shared/seo-cleanup-approval.js";
const plan = { removed_urls: ["https://usewok.com/blog/obsolete"], renamed_urls: ["https://usewok.com/blog/old => https://usewok.com/blog/new"] };
const approved = { approved_cleanup: plan };
test("scheduled and after-publish runs never delete or rename articles", () => {
  expect(cleanupApproved("schedule", approved, plan)).toBe(false);
  expect(cleanupApproved("publish", approved, plan)).toBe(false);
});
test("admin preview and unapproved cleanup leave articles unchanged", () => {
  expect(cleanupApproved("admin", {}, plan)).toBe(false);
  expect(cleanupApproved("admin", { ...approved, dry_run: true }, plan)).toBe(false);
});
test("only the exact displayed cleanup plan can be approved", () => {
  expect(cleanupApproved("admin", approved, plan)).toBe(true);
  expect(cleanupApproved("admin", { approved_cleanup: { ...plan, removed_urls: [] } }, plan)).toBe(false);
  expect(cleanupApproved("admin", { approved_cleanup: { ...plan, renamed_urls: ["different"] } }, plan)).toBe(false);
});
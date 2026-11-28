import { expect, mock, test } from "bun:test";

mock.module("@/integrations/supabase/client", () => ({ supabase: {} }));
const { slugify, slugifyTyping, slugFollowsTitle } = await import("./blog-admin.js");

test("a new article has no address until a title is typed", () => {
  expect(slugFollowsTitle({ title: "", slug: null })).toBe(true);
  expect(slugify("")).toBe("");
});

test("the address follows the title, with no placeholder or random ending", () => {
  expect(slugify("Comment choisir un CRM ?")).toBe("comment-choisir-un-crm");
  expect(slugFollowsTitle({ title: "My guide", slug: "my-guide" })).toBe(true);
  expect(slugFollowsTitle({ title: "My guide", slug: "my-guide-2" })).toBe(true);
  expect(slugFollowsTitle({ title: "Real title", slug: "untitled-article-2" })).toBe(true);
});

test("a hand-edited address stops following the title", () => {
  expect(slugFollowsTitle({ title: "My guide", slug: "custom-address" })).toBe(false);
});

test("typing a hyphen in the slug field is kept while typing", () => {
  expect(slugifyTyping("my-")).toBe("my-");
  expect(slugifyTyping("My Guide ")).toBe("my-guide-");
  expect(slugify("my-")).toBe("my");
});

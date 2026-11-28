import { expect, test } from "bun:test";
import { publishedBlogQuery, visibleBlogPosts, listedBlogPosts } from "./blog-publication.js";

test("public blog reads exclude drafts, undated and future-dated publications", () => {
  const calls = [];
  const query = Object.fromEntries(["eq", "not", "lte"].map(method => [method, (...args) => { calls.push([method, ...args]); return query; }]));
  expect(publishedBlogQuery(query, "2026-10-28T09:22:00Z")).toBe(query);
  expect(calls).toEqual([["eq", "status", "published"], ["not", "published_at", "is", null], ["lte", "published_at", "2026-10-28T09:22:00Z"]]);
});
test("older and unfeatured articles remain discoverable without exposing importer copies", () => {
  const posts = [{ slug: "older", featured: false }, { slug: "recent", featured: true }, { slug: "import-copy", publications: { subdomain: "read", active: true } }];
  expect(visibleBlogPosts(posts).map(post => post.slug)).toEqual(["older", "recent"]);
});
test("publication blogs keep their scoped query results", () => {
  const posts = [{ slug: "owned-publication-article" }];
  expect(visibleBlogPosts(posts, { id: "owned" })).toEqual(posts);
});
test("retired subdomain articles are excluded while root articles are preserved", () => {
  const posts = [{ slug: "root", publication_id: null }, { slug: "spacesphere", publication_id: "client", publications: { subdomain: "spacesphere-live", active: false } }];
  expect(visibleBlogPosts(posts).map(post => post.slug)).toEqual(["root"]);
});
test("individually excluded and invalid articles never enter public discovery", () => {
  const posts = [{slug:"guide",title:"Guide",content:"Evidence"},{slug:"hidden",title:"Hidden",content:"Evidence",robots:"noindex,follow"},{slug:"article-17",title:"Article 17",content:"Evidence"}];
  expect(visibleBlogPosts(posts).map(post => post.slug)).toEqual(["guide"]);
});
test("migrated featured articles appear on the main blog but unchecked articles stay off its listing", () => {
  const posts = [{ slug: "spacesphere-live-review", publication_id: null, featured: true }, { slug: "spacesphere-features", publication_id: null, featured: false }];
  expect(listedBlogPosts(posts).map(post => post.slug)).toEqual(["spacesphere-live-review"]);
  expect(visibleBlogPosts(posts).map(post => post.slug)).toEqual(["spacesphere-live-review", "spacesphere-features"]);
});
// Pure decisions for the automatic blog SEO maintenance (no I/O, unit-tested).
// Rules:
// - Articles with the same title (or identical text) are one article.
// - The version Google already indexed keeps its address; if none is indexed,
//   the newest published version is kept and older copies are removed.
// - The newest published text is always what readers see on the kept address.
// - Every removed or renamed address redirects to the kept one.
// - Random endings (…-mv2mbg6p) are removed only while Google does not know the address.

export const IMPORTER_SUBDOMAIN = "read";

export function titleKey(title) {
  return String(title || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

export function slugify(value) {
  return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90).replace(/-+$/g, "");
}

// Agent/editor suffixes: base36 timestamps (m + 7 chars), 6-char hashes, "-copy-<ts>".
const RANDOM_SUFFIX = /-(?:copy-)?(?:m[a-z0-9]{7}|[0-9a-f]{6})$/;
export function stripRandomSuffix(slug) {
  const s = String(slug || "");
  const m = s.match(RANDOM_SUFFIX);
  if (!m || !/\d/.test(m[0])) return s;
  const clean = s.slice(0, -m[0].length).replace(/-+$/g, "");
  return clean.length >= 3 ? clean : s;
}
export const hasRandomSuffix = (slug) => stripRandomSuffix(slug) !== slug;

export function subdomainOf(post) {
  return post?.publications?.active ? post.publications.subdomain || null : null;
}
export function postUrl(post, slug = post.slug) {
  const sub = subdomainOf(post);
  return sub ? `https://${sub}.usewok.com/${slug}` : `https://usewok.com/blog/${slug}`;
}
export function redirectKey(url) {
  const u = new URL(url);
  return { from_host: u.hostname.replace(/^www\./, ""), from_path: u.pathname.replace(/\/+$/, "") || "/" };
}

const time = (v) => (v ? Date.parse(v) || 0 : 0);
const isImporterCopy = (p) => p?.publications?.subdomain === IMPORTER_SUBDOMAIN;

/** index: Map<url, { indexed: boolean, impressions: number }> */
export function indexOf(index, post) {
  return index.get(postUrl(post)) || { indexed: false, impressions: 0 };
}

export function groupDuplicates(posts) {
  const list = posts.filter((p) => p?.id && !isImporterCopy(p));
  const parent = new Map(list.map((p) => [p.id, p.id]));
  const find = (id) => { while (parent.get(id) !== id) id = parent.get(id); return id; };
  const union = (a, b) => parent.set(find(a), find(b));
  const seen = new Map();
  for (const p of list) {
    for (const key of [titleKey(p.title) && `t:${titleKey(p.title)}`, p.content_hash && (p.content || "").length > 200 && `c:${p.content_hash}`]) {
      if (!key) continue;
      if (seen.has(key)) union(p.id, seen.get(key)); else seen.set(key, p.id);
    }
  }
  const groups = new Map();
  for (const p of list) {
    const root = find(p.id);
    groups.set(root, [...(groups.get(root) || []), p]);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}

export function chooseKeeper(group, index) {
  const indexed = group.filter((p) => indexOf(index, p).indexed || indexOf(index, p).impressions > 0);
  if (indexed.length) {
    return [...indexed].sort((a, b) => indexOf(index, b).impressions - indexOf(index, a).impressions
      || Number(b.status === "published") - Number(a.status === "published")
      || time(b.updated_at) - time(a.updated_at))[0];
  }
  const published = group.filter((p) => p.status === "published");
  const pool = published.length ? published : group;
  return [...pool].sort((a, b) => time(b.published_at || b.updated_at) - time(a.published_at || a.updated_at)
    || time(b.updated_at) - time(a.updated_at))[0];
}

/** Newest published version provides the text; falls back to the keeper itself. */
export function chooseContentSource(group, keeper) {
  const published = group.filter((p) => p.status === "published");
  if (!published.length) return keeper;
  return [...published].sort((a, b) => time(b.updated_at || b.published_at) - time(a.updated_at || a.published_at))[0];
}

export function planDuplicates(posts, index) {
  return groupDuplicates(posts).map((group) => {
    const keeper = chooseKeeper(group, index);
    const source = chooseContentSource(group, keeper);
    return {
      keeper,
      source: source.id === keeper.id ? null : source,
      publish: group.some((p) => p.status === "published"),
      remove: group.filter((p) => p.id !== keeper.id),
    };
  });
}

/** Clean addresses for published articles Google has never seen. */
export function planSlugCleanups(posts, index, takenSlugs, inspected) {
  const taken = new Set(takenSlugs);
  const plans = [];
  for (const p of posts) {
    if (p.status !== "published" || isImporterCopy(p) || !hasRandomSuffix(p.slug)) continue;
    const info = indexOf(index, p);
    const url = postUrl(p);
    if (info.indexed || info.impressions > 0 || !inspected.has(url)) continue;
    const clean = stripRandomSuffix(p.slug);
    if (taken.has(clean)) continue;
    taken.add(clean);
    plans.push({ post: p, from: p.slug, to: clean });
  }
  return plans;
}

/** First free clean slug: base, base-2, base-3… */
export function freeSlug(base, taken) {
  const root = slugify(base) || "article";
  const set = new Set(taken);
  if (!set.has(root)) return root;
  for (let i = 2; i < 1000; i++) if (!set.has(`${root}-${i}`)) return `${root}-${i}`;
  return `${root}-${Date.now().toString(36)}`;
}

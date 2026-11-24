// Topic-based internal linking shared by the live article page and the static
// copies crawlers read. Scores every other article by shared tags, category and
// title/excerpt words, so every article (old ones too) receives links instead of
// only the newest posts in a category.

const STOP = new Set("a an and are as at be by can do for from get how in into is it its of on or our the their this to vs what when why with you your best guide 2024 2025 2026".split(" "));

function words(text) {
  return new Set(
    String(text || "").toLowerCase().replace(/<[^>]+>/g, " ").split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOP.has(w)),
  );
}

function profile(post) {
  return {
    title: words(post.title),
    body: words(`${post.excerpt || ""} ${post.intro || ""}`),
    tags: new Set((post.tags || []).map((t) => String(t).toLowerCase())),
  };
}

export function rankRelated(post, all, limit = 5) {
  if (!post) return [];
  const me = profile(post);
  const scored = [];
  for (const other of all || []) {
    if (!other || other.slug === post.slug || (post.id && other.id === post.id)) continue;
    const o = profile(other);
    let score = 0;
    o.tags.forEach((t) => { if (me.tags.has(t)) score += 4; });
    if (post.category && other.category === post.category) score += 3;
    o.title.forEach((w) => { if (me.title.has(w)) score += 2; else if (me.body.has(w)) score += 1; });
    o.body.forEach((w) => { if (me.title.has(w)) score += 1; });
    // Same publication keeps readers (and crawlers) on one site.
    if ((post.publication_id || null) === (other.publication_id || null)) score += 1;
    scored.push({ other, score, date: other.published_at || "" });
  }
  scored.sort((a, b) => b.score - a.score || (b.date > a.date ? 1 : -1));
  return scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.other);
}

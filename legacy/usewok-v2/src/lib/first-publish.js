/** Classifies a published deliverable for first-publication celebrations. */
export function publishKind(d) {
  if (String(d.type || "").startsWith("youtube_") || d.channel === "youtube") return "youtube";
  if (["linkedin_post", "x_post"].includes(d.type) || d.category === "social") return "post";
  if (["editorial", "aeo_seo"].includes(d.category) || /article|guide/.test(d.type || "")) return "article";
  return null;
}

/** First real publication (with a valid public link) of each kind, in order. */
export function firstPublished(rows = []) {
  const out = new Map();
  for (const d of rows) {
    if (!["published", "live"].includes(d.status) || !d.public_url) continue;
    try { if (!/^https?:$/.test(new URL(d.public_url).protocol)) continue; } catch { continue; }
    const kind = publishKind(d);
    if (kind && !out.has(kind)) out.set(kind, { kind, item: d });
  }
  return ["article", "post", "youtube"].filter((k) => out.has(k)).map((k) => out.get(k));
}

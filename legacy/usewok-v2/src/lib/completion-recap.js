const TYPES = {
  aeo_article: "AI / SEO articles", seo_article: "AI / SEO articles", editorial_article: "Articles",
  long_term_seo: "Long-term SEO articles", directory_submission: "Directory submissions",
  linkedin_post: "LinkedIn posts", x_post: "X posts", social_post: "Social posts",
  youtube_video: "YouTube videos", youtube_short: "YouTube Shorts", backlink: "Authority backlinks",
  buyer_placement: "Buyer placements", monthly_report: "Activity reports",
};
export function recapGroups(counts = []) {
  const result = new Map();
  for (const item of counts) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity <= 0) continue;
    const label = TYPES[item.type] || "Other completed work";
    result.set(label, (result.get(label) || 0) + quantity);
  }
  return Array.from(result, ([label, quantity]) => ({ label, quantity }));
}
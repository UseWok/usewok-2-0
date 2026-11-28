import { noindex } from "./seo-policy.js";
import { publicArticleIssues } from "../../supabase/functions/_shared/article-links.js";
/** Every public read excludes drafts and future publications, including fallbacks. */
export function publishedBlogQuery(query, now = new Date().toISOString()) {
  return query.eq("status", "published").not("published_at", "is", null).lte("published_at", now);
}

/** Root discovery never exposes retired subdomain articles; featured is a separate listing choice. */
export function visibleBlogPosts(rows, publication = null) {
  return rows.filter(post => {
    if (noindex(post.robots)) return false;
    if (!publication && (post.publication_id || post.publications?.subdomain)) return false;
    // Partial rows used by tools are not content; assess only complete article records.
    return !("content" in post) || publicArticleIssues(post).length === 0;
  });
}

/** The checkbox controls the blog listing, not article availability or indexing. */
export function listedBlogPosts(rows, publication = null) {
  return visibleBlogPosts(rows, publication).filter(post => publication || post.featured === true);
}
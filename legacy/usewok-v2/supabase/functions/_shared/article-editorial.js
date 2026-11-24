/** Conservative extraction: remove only explicitly labelled production blocks, never prose. */
export function separateProductionFields(post) {
  let content = String(post?.content || "");
  const removed = [];
  const metadata = {};
  const plain = value => value.replace(/<[^>]+>/g, " ").replace(/[*>🔎]/g, "").replace(/\s+/g, " ").trim();
  const capture = block => {
    removed.push(block);
    for (const [label, key] of [["SEO title", "meta_title"], ["Meta description", "meta_description"]]) {
      const line = block.match(new RegExp(`${label}:?(?:\\*\\*|<\\/strong>)?\\s*([^\\n<]+)`, "i"));
      if (line) metadata[key] = plain(line[1]);
    }
    return "";
  };
  content = content.replace(/<p\b[^>]*>\s*<strong>Internal SEO\/GEO metadata[\s\S]*?<\/p>/gi, capture);
  content = content.replace(/<p\b[^>]*>\s*<strong>Ready-to-publish article body starts[\s\S]*?<\/p>/gi, capture);
  content = content.replace(/^(?:>\s*)?(?:🔎\s*)?\*\*(?:SEO title|Meta description|Suggested slug|Slug|Primary quer(?:y|ies)|Secondary queries|GEO question|Primary search intent):?\*\*[^\n]*(?:\n|$)/gim, capture);
  content = content.replace(/^#{1,6}\s+Article\s+\d+\s*\/\s*\d+\s*[—–-]\s*([^\n]+)(?:\n|$)/im, (_, title) => {
    removed.push(`Production heading: Article sequence — ${title}`);
    return `# ${title}\n`;
  });
  content = content.replace(/^#{1,6}[^\n]*\(Slot\s+\d+\)[^\n]*(?:\n|$)/gim, capture);
  const intro = productionText(post?.intro) ? null : post?.intro;
  const excerpt = productionText(post?.excerpt) ? null : post?.excerpt;
  if (productionText(post?.intro)) removed.push(`Internal introduction:\n${post.intro}`);
  if (productionText(post?.excerpt)) removed.push(`Internal excerpt:\n${post.excerpt}`);
  return { content: content.trim(), intro, excerpt, metadata, instructions: removed.join("\n\n").trim() };
}

export function placeholderTitle(title) {
  return /^(?:sans\s+titre|untitled(?:\s+article)?|article\s+\d+(?:\s*\/\s*\d+)?|slot\s+\d+)\s*[.!]?$/i.test(String(title || "").trim());
}

export function productionText(value) {
  const text = String(value || "").replace(/<[^>]+>/g, " ").replace(/[*_]/g, "");
  return /(?:\bslot\s+\d+\b|\b(?:SEO title|Meta description|Suggested slug|Primary quer(?:y|ies)|Secondary queries|GEO question)\s*:|Internal SEO\/GEO metadata|Ready-to-publish article body starts|do not copy into the published article)/i.test(text);
}

export function duplicateTopics(post, rows = []) {
  const words = value => new Set(String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]{3,}/g) || []);
  const a = words(post?.title);
  return rows.filter(row => {
    if (row.id === post?.id || row.publication_id !== post?.publication_id || !a.size) return false;
    const b = words(row.title);
    const overlap = [...a].filter(word => b.has(word)).length;
    return overlap / new Set([...a, ...b]).size >= 0.7;
  });
}
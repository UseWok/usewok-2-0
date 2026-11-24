const ALLOWED_TAGS = new Set(["P", "STRONG", "EM", "A"]);

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeHref(value) {
  const href = String(value || "").trim();
  if (!href) return null;
  if (/^(https?:|mailto:|\/|#)/i.test(href)) return href;
  return null;
}

function sanitizeNode(node) {
  if (node.nodeType === 3) return escapeHtml(node.textContent);
  if (node.nodeType !== 1) return "";

  const tag = node.tagName;
  const children = Array.from(node.childNodes).map(sanitizeNode).join("");
  if (!ALLOWED_TAGS.has(tag)) return children;

  const name = tag.toLowerCase();
  if (name !== "a") return `<${name}>${children}</${name}>`;
  const href = safeHref(node.getAttribute("href"));
  if (!href) return children;
  const external = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
  return `<a href="${escapeHtml(href)}"${external}>${children}</a>`;
}

/** Sanitizes the intentionally small HTML subset supported by article introductions. */
export function sanitizeArticleIntro(value) {
  const input = String(value || "").trim();
  if (!input) return "";
  if (typeof DOMParser === "undefined") return `<p>${escapeHtml(input)}</p>`;

  const document = new DOMParser().parseFromString(`<body>${input}</body>`, "text/html");
  const html = Array.from(document.body.childNodes).map(sanitizeNode).join("").trim();
  return /<p\b/i.test(html) ? html : `<p>${html}</p>`;
}

/** Plain, length-limited text for cards and metadata. */
export function articleIntroText(value, maxLength = 180) {
  const input = String(value || "").trim();
  if (!input) return "";
  let text;
  if (typeof DOMParser !== "undefined") {
    text = new DOMParser().parseFromString(input, "text/html").body.textContent || "";
  } else {
    text = input.replace(/<[^>]*>/g, " ");
  }
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}
// Copy-paste from a live article into Medium (or any editor that drops <table>):
// the clipboard receives the same import-friendly HTML as the static copies and RSS —
// tables as labelled paragraphs, no whitespace or empty blocks that become blank lines.
// The page itself is never changed.

const BLOCKS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "FIGURE", "BLOCKQUOTE", "PRE", "HR", "TABLE", "DIV", "SECTION", "ARTICLE", "HEADER"]);

function cellHtml(cell) {
  const clone = cell.cloneNode(true);
  clone.querySelectorAll("img, svg, button").forEach((n) => n.remove());
  clone.querySelectorAll("li").forEach((li) => li.prepend(" • "));
  clone.querySelectorAll("p, br, ul, ol, li, div").forEach((n) => n.after(" "));
  let html = clone.innerHTML.replace(/<\/?(?:p|ul|ol|li|div|span|h[1-6])\b[^>]*>/gi, " ").replace(/<br\s*\/?>/gi, " ");
  return html.replace(/\s+/g, " ").replace(/^\s*•\s*/, "").trim();
}
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function tableToParagraphs(table, doc) {
  const rows = [...table.querySelectorAll("tr")].map((tr) =>
    [...tr.children].filter((c) => c.tagName === "TH" || c.tagName === "TD").map((c) => ({ head: c.tagName === "TH", html: cellHtml(c) })));
  const filled = rows.filter((r) => r.some((c) => text(c.html)));
  const frag = doc.createDocumentFragment();
  if (!filled.length) return frag;
  const hasHead = filled.length > 1 && (!!table.querySelector("thead") || filled[0].every((c) => c.head));
  const heads = hasHead ? filled[0].map((c) => text(c.html)) : [];
  const body = hasHead ? filled.slice(1) : filled;
  const cols = Math.max(...body.map((r) => r.length));
  const caption = table.querySelector("caption");
  const out = [];
  if (caption && text(caption.innerHTML)) out.push(`<p><em>${cellHtml(caption)}</em></p>`);
  for (const r of body) {
    const [first, ...rest] = r;
    if (!first || !text(first.html)) {
      const cells = r.filter((c) => text(c.html));
      if (cells.length) out.push(`<p>${cells.map((c) => c.html).join(" · ")}</p>`);
      continue;
    }
    const parts = rest.map((c, i) => ({ c, label: heads[i + 1] })).filter(({ c }) => text(c.html));
    if (!parts.length) out.push(`<p><strong>${first.html}</strong></p>`);
    else if (cols <= 2 && parts.length === 1) out.push(`<p><strong>${first.html.replace(/\s*:\s*$/, "")}:</strong> ${parts[0].c.html}</p>`);
    else out.push(`<p><strong>${first.html.replace(/\s*:\s*$/, "")}</strong></p><ul>${parts.map(({ c, label }) => `<li>${label ? `${esc(label)}: ` : ""}${c.html}</li>`).join("")}</ul>`);
  }
  const holder = doc.createElement("div");
  holder.innerHTML = out.join("");
  while (holder.firstChild) frag.appendChild(holder.firstChild);
  return frag;
}

function tidy(root) {
  root.querySelectorAll("script, style, button, svg, noscript").forEach((n) => n.remove());
  root.querySelectorAll("table").forEach((t) => t.replaceWith(tableToParagraphs(t, root.ownerDocument)));
  root.querySelectorAll("[class], [style], [id]").forEach((n) => { n.removeAttribute("class"); n.removeAttribute("style"); n.removeAttribute("id"); });
  // Unwrap pure wrappers so no layout element becomes an empty line.
  root.querySelectorAll("div, section, article, header, span").forEach((n) => n.replaceWith(...n.childNodes));
  root.querySelectorAll("h1, h2, h3, h4, h5, h6, p, li, blockquote").forEach((n) => {
    if (!n.textContent.trim() && !n.querySelector("img")) { n.remove(); return; }
    while (n.lastChild && (n.lastChild.nodeName === "BR" || (n.lastChild.nodeType === 3 && !n.lastChild.textContent.trim()))) n.lastChild.remove();
    while (n.firstChild && (n.firstChild.nodeName === "BR" || (n.firstChild.nodeType === 3 && !n.firstChild.textContent.trim()))) n.firstChild.remove();
  });
  // Quotes: one block, bar only as tall as the text.
  root.querySelectorAll("blockquote").forEach((q) => {
    const parts = [...q.querySelectorAll("p")];
    if (parts.length) q.innerHTML = parts.map((p) => p.innerHTML.trim()).filter(Boolean).join("<br>");
  });
  // Whitespace between blocks becomes blank lines in editors.
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const blanks = [];
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.textContent.trim()) continue;
    const prev = n.previousSibling, next = n.nextSibling, parent = n.parentNode;
    const atEdge = !prev || !next;
    if ((prev && BLOCKS.has(prev.nodeName)) || (next && BLOCKS.has(next.nodeName)) || (atEdge && (parent === root || BLOCKS.has(parent.nodeName)))) blanks.push(n);
  }
  blanks.forEach((n) => n.remove());
  return root;
}

/** Installs a copy handler: selections that touch `article` are rewritten for clean pasting. */
export function installArticleCopy(article) {
  const onCopy = (event) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount || !event.clipboardData) return;
    const range = sel.getRangeAt(0);
    if (!range.intersectsNode(article)) return;
    const box = document.createElement("div");
    box.appendChild(range.cloneContents());
    // A selection inside one table cell is plain text; keep the browser default.
    if (!box.querySelector("table, p, h1, h2, h3, h4, li") && !box.querySelector("tr")) return;
    tidy(box);
    event.clipboardData.setData("text/html", box.innerHTML);
    event.clipboardData.setData("text/plain", sel.toString());
    event.preventDefault();
  };
  document.addEventListener("copy", onCopy);
  return () => document.removeEventListener("copy", onCopy);
}

export const __test = { tidy };

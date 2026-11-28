/**
 * HTML → article content importer.
 *
 * Produces the editor's native content format: Markdown blocks for text
 * structures, plus sanitized <table> blocks (Markdown tables cannot express
 * rowspan/colspan, so real tables are kept as clean table markup and rendered
 * by ArticleBody). No raw tags ever leak into visible text.
 */

const BLOCK_TAGS = new Set([
  "p", "div", "section", "article", "main", "header", "footer", "aside",
  "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote",
  "pre", "hr", "figure", "figcaption", "table", "br",
]);

const DROP_TAGS = new Set(["script", "style", "noscript", "iframe", "svg", "head", "meta", "link", "form", "button", "input"]);

function escapeInline(text) {
  return text
    .replace(/([\\`*_[\]])/g, "\\$1")
    .replace(/^(\s*)(#{1,6}\s)/g, "$1\\$2")
    .replace(/^(\s*)([-+*])(\s)/g, "$1\\$2$3")
    .replace(/^(\s*)(\d+)\.(\s)/g, "$1$2\\.$3");
}

function collapse(text) {
  return text.replace(/[\t\f\r ]*\n[\t\f\r ]*/g, " ").replace(/\s{2,}/g, " ");
}

function attr(el, name) {
  const value = el.getAttribute(name);
  return value ? value.trim() : "";
}

/** Inline content of an element → Markdown inline string. */
function inlineOf(node) {
  let out = "";
  node.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      out += escapeInline(collapse(child.nodeValue || ""));
      return;
    }
    if (child.nodeType !== 1) return;
    const el = /** @type {Element} */ (child);
    const tag = el.tagName.toLowerCase();
    if (DROP_TAGS.has(tag)) return;

    if (tag === "br") {
      out += "  \n";
      return;
    }
    if (tag === "code") {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (text) out += `\`${text.replace(/`/g, "")}\``;
      return;
    }
    if (tag === "strong" || tag === "b") {
      const inner = inlineOf(el).trim();
      out += inner ? `**${inner}**` : "";
      return;
    }
    if (tag === "em" || tag === "i") {
      const inner = inlineOf(el).trim();
      out += inner ? `*${inner}*` : "";
      return;
    }
    if (tag === "a") {
      const href = attr(el, "href");
      const inner = inlineOf(el).trim() || href;
      out += href ? `[${inner}](${href})` : inner;
      return;
    }
    if (tag === "img") {
      const src = attr(el, "src");
      if (!src) return;
      out += `![${escapeInline(attr(el, "alt"))}](${src})`;
      return;
    }
    out += inlineOf(el);
  });
  return out;
}

function listBlock(el, depth) {
  const ordered = el.tagName.toLowerCase() === "ol";
  const pad = "  ".repeat(depth);
  const lines = [];
  let index = Number(attr(el, "start") || 1) || 1;
  Array.from(el.children).forEach((li) => {
    if (li.tagName.toLowerCase() !== "li") return;
    const nested = [];
    const own = document.createElement("div");
    Array.from(li.childNodes).forEach((child) => {
      const tag = child.nodeType === 1 ? child.tagName.toLowerCase() : "";
      if (tag === "ul" || tag === "ol") nested.push(child);
      else own.appendChild(child.cloneNode(true));
    });
    const marker = ordered ? `${index++}. ` : "- ";
    const text = inlineOf(own).trim() || "";
    lines.push(`${pad}${marker}${text}`);
    nested.forEach((sub) => {
      const subLines = listBlock(sub, depth + 1);
      if (subLines) lines.push(subLines);
    });
  });
  return lines.join("\n");
}

const CELL_ALIGN = new Set(["left", "center", "right"]);

/** Rebuilds a table with only safe attributes, preserving rowspan/colspan. */
function tableBlock(el) {
  const rowsHtml = [];

  const renderRow = (tr, defaultCell) => {
    const cells = [];
    Array.from(tr.children).forEach((cell) => {
      const tag = cell.tagName.toLowerCase();
      if (tag !== "td" && tag !== "th") return;
      const name = tag === "th" ? "th" : defaultCell;
      const parts = [];
      const colspan = parseInt(attr(cell, "colspan"), 10);
      const rowspan = parseInt(attr(cell, "rowspan"), 10);
      if (colspan > 1) parts.push(` colspan="${colspan}"`);
      if (rowspan > 1) parts.push(` rowspan="${rowspan}"`);
      const align = attr(cell, "align").toLowerCase();
      if (CELL_ALIGN.has(align)) parts.push(` align="${align}"`);
      const scope = attr(cell, "scope").toLowerCase();
      if (name === "th" && (scope === "col" || scope === "row")) parts.push(` scope="${scope}"`);
      const inner = inlineOf(cell).trim();
      cells.push(`<${name}${parts.join("")}>${inner}</${name}>`);
    });
    return cells.length ? `<tr>${cells.join("")}</tr>` : "";
  };

  const sections = [];
  const thead = el.querySelector(":scope > thead");
  const bodies = Array.from(el.querySelectorAll(":scope > tbody"));
  const looseRows = Array.from(el.querySelectorAll(":scope > tr"));

  if (thead) {
    const rows = Array.from(thead.querySelectorAll(":scope > tr")).map((tr) => renderRow(tr, "th")).filter(Boolean);
    if (rows.length) sections.push(`<thead>${rows.join("")}</thead>`);
  }
  const bodyRows = [];
  bodies.forEach((tbody) => {
    Array.from(tbody.querySelectorAll(":scope > tr")).forEach((tr) => {
      const row = renderRow(tr, "td");
      if (row) bodyRows.push(row);
    });
  });
  looseRows.forEach((tr) => {
    const row = renderRow(tr, "td");
    if (row) bodyRows.push(row);
  });
  if (!thead && bodyRows.length) {
    // No explicit head: promote a first row made only of th cells.
    const firstTr = (bodies[0]?.querySelector(":scope > tr")) || looseRows[0];
    const onlyTh = firstTr && Array.from(firstTr.children).length > 0 &&
      Array.from(firstTr.children).every((c) => c.tagName.toLowerCase() === "th");
    if (onlyTh) {
      sections.push(`<thead>${bodyRows.shift()}</thead>`);
    }
  }
  if (bodyRows.length) sections.push(`<tbody>${bodyRows.join("")}</tbody>`);
  if (!sections.length) return "";

  const caption = el.querySelector(":scope > caption");
  const captionHtml = caption && (caption.textContent || "").trim()
    ? `<caption>${inlineOf(caption).trim()}</caption>`
    : "";

  // The wrapper (scroll container) is added by the renderer, not here.
  rowsHtml.push(`<table>${captionHtml}${sections.join("")}</table>`);
  return rowsHtml.join("");
}

function figureBlock(el) {
  const img = el.querySelector("img");
  if (!img) return inlineOf(el).trim();
  const src = attr(img, "src");
  if (!src) return "";
  const caption = el.querySelector("figcaption");
  const captionText = caption ? collapse(caption.textContent || "").trim() : "";
  const title = captionText ? ` "${captionText.replace(/"/g, "'")}"` : "";
  return `![${escapeInline(attr(img, "alt"))}](${src}${title})`;
}

function codeBlock(el) {
  const code = el.querySelector("code") || el;
  const language = (attr(code, "class").match(/language-([\w+-]+)/) || [])[1] || "";
  const text = (code.textContent || "").replace(/\n+$/, "");
  if (!text.trim()) return "";
  const fence = text.includes("```") ? "````" : "```";
  return `${fence}${language}\n${text}\n${fence}`;
}

function walk(node, blocks) {
  Array.from(node.childNodes).forEach((child) => {
    if (child.nodeType === 3) {
      const text = collapse(child.nodeValue || "").trim();
      if (text) blocks.push(escapeInline(text));
      return;
    }
    if (child.nodeType !== 1) return;
    const el = /** @type {Element} */ (child);
    const tag = el.tagName.toLowerCase();
    if (DROP_TAGS.has(tag)) return;

    switch (tag) {
      case "h1":
      case "h2":
        blocks.push(`## ${inlineOf(el).trim()}`);
        return;
      case "h3":
        blocks.push(`### ${inlineOf(el).trim()}`);
        return;
      case "h4":
      case "h5":
      case "h6":
        blocks.push(`### ${inlineOf(el).trim()}`);
        return;
      case "p": {
        const text = inlineOf(el).trim();
        if (text) blocks.push(text);
        return;
      }
      case "ul":
      case "ol": {
        const list = listBlock(el, 0);
        if (list.trim()) blocks.push(list);
        return;
      }
      case "blockquote": {
        const inner = [];
        walk(el, inner);
        const quote = inner.join("\n\n").split("\n").map((line) => `> ${line}`.trimEnd()).join("\n");
        if (quote.trim().length > 1) blocks.push(quote);
        return;
      }
      case "pre": {
        const code = codeBlock(el);
        if (code) blocks.push(code);
        return;
      }
      case "hr":
        blocks.push("---");
        return;
      case "figure": {
        const fig = figureBlock(el);
        if (fig) blocks.push(fig);
        return;
      }
      case "table": {
        const table = tableBlock(el);
        if (table) blocks.push(table);
        return;
      }
      case "img": {
        const src = attr(el, "src");
        if (src) blocks.push(`![${escapeInline(attr(el, "alt"))}](${src})`);
        return;
      }
      case "br":
        return;
      default: {
        const hasBlockChild = Array.from(el.children).some((c) => BLOCK_TAGS.has(c.tagName.toLowerCase()));
        if (hasBlockChild || !BLOCK_TAGS.has(tag)) {
          if (hasBlockChild) {
            walk(el, blocks);
            return;
          }
          const text = inlineOf(el).trim();
          if (text) blocks.push(text);
          return;
        }
        walk(el, blocks);
      }
    }
  });
}

/** Converts an HTML document or fragment into editor content. */
export function htmlToArticleContent(html) {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  doc.querySelectorAll("script,style,noscript,iframe,svg,nav,form").forEach((el) => el.remove());
  const root = doc.querySelector("article, main") || doc.body;
  const blocks = [];
  walk(root, blocks);
  return blocks
    .map((b) => b.replace(/[ \t]+$/gm, "").trim())
    .filter(Boolean)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Reads the <title> / first h1 so the import can suggest a title. */
export function htmlTitle(html) {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  const h1 = doc.querySelector("h1");
  const title = (h1?.textContent || doc.querySelector("title")?.textContent || "").trim();
  return title.replace(/\s+/g, " ");
}

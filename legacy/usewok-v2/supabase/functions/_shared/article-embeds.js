// Third-party widgets pasted into articles (e.g. "Watch on Humanly" buttons) are
// multi-line raw HTML. Markdown only treats HTML as a block when the opening tag
// fits on one line, so these widgets used to break apart and their tiny icon was
// blown up into a full-width article figure. This turns every widget into one
// safe, single-line `<div class="uw-embed">` block shared by the live page,
// the static copies crawlers read, RSS and the importer copy.
// Widgets pasted inside an ```html fence or HTML-escaped (&lt;a …&gt;) by an
// editor or agent are recognised too, so they never show up as raw code.

const FENCE = /^(```|~~~)\s*([\w-]*)\s*$/;
const WIDGET = /(?:<div class="uw-embed">)?(?:<!--[\s\S]*?-->\s*)?<a\b[^>]*?(?:\bstyle\s*=|>\s*<img\b)[\s\S]*?<\/a>(?:<\/div>)?/gi;
const ESCAPED = /(?:&lt;!--[\s\S]*?--&gt;\s*)?&lt;a\b[\s\S]*?&lt;\/a&gt;/gi;

const unescape = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function cleanWidget(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*\/?\s*(script|iframe|object|embed|style|form|input|button)\b[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi, "")
    .replace(/expression\s*\(|url\s*\(\s*["']?\s*javascript:/gi, "")
    .replace(/[\s\u00a0]+/g, " ")
    .replace(/\s+>/g, ">")
    .replace(/>\s+</g, "><")
    .trim();
}

const toEmbeds = (text) => text.replace(WIDGET, (match) => {
  const widget = cleanWidget(match.replace(/^<div class="uw-embed">/, "").replace(/<\/div>$/, ""));
  return widget ? `\n\n<div class="uw-embed">${widget}</div>\n\n` : "";
});

// A fence holding nothing but one widget was meant to be shown, not read as code.
function fencedWidget(lang, lines) {
  if (lang && !/^(html|htm|xml)$/i.test(lang)) return null;
  const body = lines.join("\n").trim();
  const rest = body.replace(WIDGET, "").replace(/<!--[\s\S]*?-->/g, "").trim();
  WIDGET.lastIndex = 0;
  return body && !rest && /<a\b/i.test(body) ? toEmbeds(body) : null;
}

/** Rewrites widget HTML into isolated embed blocks; real code blocks are left untouched. */
export function normalizeEmbeds(input) {
  let text = String(input ?? "").replace(/\r\n?/g, "\n");
  if (!/<a\b|&lt;a\b/i.test(text)) return text;
  const parts = [];
  let buffer = [];
  let fence = null;
  const flush = () => {
    if (!buffer.length) return;
    const chunk = buffer.join("\n").replace(ESCAPED, (m) => {
      const raw = unescape(m);
      return /\bstyle\s*=|>\s*<img\b/i.test(raw) ? raw : m;
    });
    parts.push(toEmbeds(chunk));
    buffer = [];
  };
  for (const line of text.split("\n")) {
    const open = FENCE.exec(line.trim());
    if (fence) {
      if (/^(```|~~~)\s*$/.test(line.trim()) && line.trim().startsWith(fence.mark)) {
        const embed = fencedWidget(fence.lang, fence.lines);
        parts.push(embed ?? [fence.open, ...fence.lines, line].join("\n"));
        fence = null;
      } else fence.lines.push(line);
      continue;
    }
    if (open) { flush(); fence = { mark: open[1], lang: open[2], open: line, lines: [] }; continue; }
    buffer.push(line);
  }
  if (fence) parts.push([fence.open, ...fence.lines].join("\n"));
  flush();
  return parts.join("\n").replace(/\n{3,}/g, "\n\n");
}

/** Article text without widgets: a widget icon must never become the article cover. */
export function withoutEmbeds(input) {
  return normalizeEmbeds(input).replace(/<div class="uw-embed">[\s\S]*?<\/div>/g, "");
}

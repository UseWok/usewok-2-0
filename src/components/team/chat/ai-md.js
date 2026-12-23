// The workspace AI chat's Markdown and word-by-word reveal (public/tt-ai.js), ported unchanged. md() escapes every
// text before it adds tags, and only http(s) links are kept, so its output is safe to set as HTML.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function inl(s) {
  s = esc(s);
  const cd = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { cd.push(c); return "\u0000" + (cd.length - 1) + "\u0000"; });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => "<code>" + cd[+i] + "</code>");
}

export function md(src) {
  const A = String(src || "").replace(/\r/g, "").split("\n"), o = [], UL = /^\s*[-*•]\s+/, OL = /^\s*\d+[.)]\s+/;
  let i = 0;
  const cells = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  while (i < A.length) {
    const l = A[i];
    if (/^```/.test(l)) { const b = []; i++; while (i < A.length && !/^```/.test(A[i])) b.push(A[i++]); i++; o.push("<pre><code>" + esc(b.join("\n")) + "</code></pre>"); continue; }
    if (!l.trim()) { i++; continue; }
    const h = l.match(/^(#{1,4})\s+(.*)/);
    if (h) { o.push("<h" + h[1].length + ">" + inl(h[2]) + "</h" + h[1].length + ">"); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { o.push("<hr>"); i++; continue; }
    if (/^\s*\|/.test(l) && i + 1 < A.length && /^\s*\|?\s*:?-{2,}/.test(A[i + 1])) {
      const rows = []; while (i < A.length && /^\s*\|/.test(A[i])) rows.push(A[i++]);
      o.push("<div class=tt-ai-tw><table><thead><tr>" + cells(rows[0]).map((c) => "<th>" + inl(c) + "</th>").join("") + "</tr></thead><tbody>" +
        rows.slice(2).map((r) => "<tr>" + cells(r).map((c) => "<td>" + inl(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>");
      continue;
    }
    if (/^>\s?/.test(l)) { const qb = []; while (i < A.length && /^>\s?/.test(A[i])) qb.push(A[i++].replace(/^>\s?/, "")); o.push("<blockquote>" + md(qb.join("\n")) + "</blockquote>"); continue; }
    if (UL.test(l) || OL.test(l)) {
      const isO = OL.test(l), re = isO ? OL : UL, it = [];
      while (i < A.length && (re.test(A[i]) || (!A[i].trim() && i + 1 < A.length && re.test(A[i + 1])))) {
        if (!A[i].trim()) { i++; continue; }
        let t = A[i++].replace(re, "");
        while (i < A.length && /^\s{2,}\S/.test(A[i]) && !UL.test(A[i]) && !OL.test(A[i])) t += " " + A[i++].trim();
        it.push("<li>" + inl(t) + "</li>");
      }
      o.push((isO ? "<ol>" : "<ul>") + it.join("") + (isO ? "</ol>" : "</ul>"));
      continue;
    }
    const p = [l]; i++;
    while (i < A.length && A[i].trim() && !/^(#{1,4}\s|>|```|\s*[-*•]\s+|\s*\d+[.)]\s+|\s*\|)/.test(A[i])) p.push(A[i++]);
    o.push("<p>" + p.map(inl).join("<br>") + "</p>");
  }
  return o.join("");
}

/** Reveals the answer in `box` word by word (about 150 batches, 26 ms apart); returns a function that ends it at once. */
export function reveal(box, text, onStep, onDone) {
  box.innerHTML = md(text);
  const items = [], nodes = [], w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = w.nextNode())) nodes.push(n);
  nodes.forEach((node) => {
    if (node.nodeType === 1) { if (node.tagName === "HR") items.push(node); return; }
    if (!node.nodeValue.trim()) return;
    const f = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach((p) => {
      if (!p) return;
      if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; }
      const s = document.createElement("span"); s.className = "tt-w"; s.textContent = p; f.appendChild(s); items.push(s);
    });
    node.parentNode.replaceChild(f, node);
  });
  box.querySelectorAll("p,li,h1,h2,h3,h4,blockquote,tr,hr,pre,ul,ol,.tt-ai-tw").forEach((e) => e.setAttribute("data-pend", ""));
  let i = 0, done = false, tail = 0;
  const per = Math.max(1, Math.ceil(items.length / 150));
  const end = () => { if (done) return; done = true; clearInterval(iv); clearTimeout(tail); box.innerHTML = md(text); onDone(); };
  const iv = setInterval(() => {
    const batch = [];
    for (let k = 0; k < per && i < items.length; k++) {
      const it = items[i++];
      for (let p = it; p && p !== box; p = p.parentNode) if (p.removeAttribute) p.removeAttribute("data-pend");
      if (it.tagName === "SPAN") batch.push(it);
    }
    requestAnimationFrame(() => batch.forEach((s) => s.classList.add("on")));
    onStep();
    if (i >= items.length) { clearInterval(iv); tail = setTimeout(end, 420); }
  }, 26);
  return end;
}

export const worked = (s) => { s = Math.max(1, s || 1); return "Worked for " + (s < 60 ? s + "s" : Math.floor(s / 60) + "m " + (s % 60) + "s"); };
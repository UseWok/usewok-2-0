// Repairs tables written by AI agents so they always render as clean GFM tables.
// Handles: missing blank lines, missing/odd separator rows, uneven columns,
// tab-separated rows, box-drawing (│ ─ ┼) and ASCII grid (+---+) tables, literal "\n".
const SEP_CELL = /^:?-{1,}:?$/;
const GRID_LINE = /^\s*[+|\-=:─━┼┌┐└┘├┤┬┴╋═╪╞╡\s]+\s*$/;

function cellsOf(line) {
  let s = line.replace(/[│┃║]/g, "|").trim();
  if (!s.includes("|") && s.includes("\t")) s = s.split("\t").join("|");
  s = s.replace(/^\|/, "").replace(/\|$/, "");
  return s.split(/(?<!\\)\|/).map((c) => c.trim());
}

function isRow(line) {
  const s = line.replace(/[│┃║]/g, "|").trim();
  if (!s) return false;
  const pipes = (s.match(/(?<!\\)\|/g) || []).length;
  if (pipes >= 2 || (pipes === 1 && (s.startsWith("|") || s.endsWith("|")) && s.length > 2)) return true;
  return (s.match(/\t/g) || []).length >= 1 && s.split("\t").filter(Boolean).length >= 2;
}

function render(rows) {
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (r) => [...r, ...Array(cols - r.length).fill("")];
  const line = (r) => `| ${pad(r).join(" | ")} |`;
  return [line(rows[0]), `| ${Array(cols).fill("---").join(" | ")} |`, ...rows.slice(1).map(line)].join("\n");
}

export function fixMarkdownTables(input) {
  let text = String(input ?? "");
  if (!text.includes("\n") && text.includes("\\n")) text = text.replace(/\\n/g, "\n");
  text = text.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const out = [];
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    if (fence || !(isRow(l) || (GRID_LINE.test(l) && /[+┼─]/.test(l) && isRow(lines[i + 1] || "")))) {
      out.push(l);
      continue;
    }
    const block = [];
    let j = i;
    while (j < lines.length) {
      const cur = lines[j];
      if (isRow(cur) || (GRID_LINE.test(cur) && cur.trim())) { block.push(cur); j++; continue; }
      if (!cur.trim() && isRow(lines[j + 1] || "") && block.length) { j++; continue; }
      break;
    }
    const rows = block
      .filter((b) => !(GRID_LINE.test(b) && !/[A-Za-z0-9]/.test(b)))
      .map(cellsOf)
      .filter((r) => !r.every((c) => SEP_CELL.test(c) || c === ""));
    if (rows.length < 2) { out.push(...block); i = j - 1; continue; }
    if (out.length && out[out.length - 1].trim()) out.push("");
    out.push(render(rows), "");
    i = j - 1;
  }
  return out.join("\n");
}

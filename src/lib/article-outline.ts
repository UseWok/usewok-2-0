/** Number rendered headings, not saved editor content; preserve inline formatting and stable links. */
export function numberArticleHeadings(html: string): string {
  const matches = [...html.matchAll(/<h([2-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)];
  const lastMain = [...matches].reverse().find(m => m[1] === '2') ?? matches.at(-1);
  const sources = lastMain && /^(?:(?:verified|official|primary|cited|reference|trusted)\s+)?(?:sources?|references?|sources\s*(?:&|and)\s*references?)\s*:?$/i.test((lastMain[3] ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/^\s*\d+(?:\.\d+)*[.)]?\s*/, '').trim());
  const counters = [0, 0, 0, 0, 0];
  const base = matches.some(m => m[1] === '2') ? 2 : Number(matches[0]?.[1] ?? 2);
  return html.replace(/<h([2-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (full, level: string, attrs: string, body: string, offset: number) => {
    const clean = body.replace(/^(\s*(?:<[^>]+>)*\s*)\d+(?:\.\d+)*[.)]?\s+/, '$1');
    if (sources && lastMain && offset >= (lastMain.index ?? Infinity)) return `<h${level}${attrs}>${clean}</h${level}>`;
    const depth = Math.max(0, Number(level) - base);
    counters[depth] = (counters[depth] ?? 0) + 1;
    for (let i = depth + 1; i < counters.length; i++) counters[i] = 0;
    for (let i = 0; i < depth; i++) if (!counters[i]) counters[i] = 1;
    const prefix = counters.slice(0, depth + 1).join('.') + '.';
    return `<h${level}${attrs}>${prefix} ${clean}</h${level}>`;
  });
}
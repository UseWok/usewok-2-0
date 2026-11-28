// Article title gaps: the tracked buyer questions where AI answers never named the client in the latest scan.
// Titles are written only for these questions, so every article targets a place the brand is missing.
/** rows = ai_visibility_responses of one scan. Returns [{ prompt, topic, competitors, engines }] where no engine named the brand. */
export function uncitedQuestions(rows) {
  const by = new Map();
  for (const r of Array.isArray(rows) ? rows : []) {
    const prompt = String(r?.prompt || '').trim();
    if (!prompt) continue;
    const g = by.get(prompt) || { prompt, topic: String(r.topic || '').trim(), cited: false, competitors: new Set(), engines: 0 };
    g.engines += 1;
    if (r.brand_named) g.cited = true;
    for (const c of Array.isArray(r.competitors) ? r.competitors : []) if (c) g.competitors.add(String(c));
    by.set(prompt, g);
  }
  return [...by.values()].filter((g) => !g.cited).map((g) => ({ prompt: g.prompt, topic: g.topic, competitors: [...g.competitors], engines: g.engines }));
}
/** Keeps a title only when it points at a real uncited question index; one title per question first, then extras spread evenly. */
export function keepGapTitles(rows, gaps, max = 12) {
  const out = [], used = new Map();
  for (const r of Array.isArray(rows) ? rows : []) {
    const i = Number(r?.gap);
    if (!Number.isInteger(i) || i < 0 || i >= gaps.length) continue;
    if ((used.get(i) || 0) >= 2) continue;
    used.set(i, (used.get(i) || 0) + 1);
    out.push({ ...r, gap: i });
  }
  return out.slice(0, max);
}

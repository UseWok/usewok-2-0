// Search Console figures for a workspace still on sample data (the same shape as getSearch), so the Google view shows
// every card as it will look once Search Console is connected. Always shown with the "Sample data" tag.
const DAY = 864e5;
const wave = (i, k) => Math.sin(i * 0.9 + k) * 0.5 + Math.sin(i * 0.23 + k * 2) * 0.5;

export function sampleSearch(d) {
  const word = d.brand.split(".")[0].toLowerCase(), site = `https://${d.brand}/`, n = d.days, t0 = Date.parse(d.from);
  const daily = Array.from({ length: n }, (_, i) => {
    const wk = new Date(t0 + i * DAY).getUTCDay(), weekend = wk === 0 || wk === 6 ? 0.72 : 1;
    const clicks = Math.round((118 + i * (60 / n) + wave(i, 1) * 22) * weekend);
    const impressions = Math.round(clicks * (29 + wave(i, 3) * 3));
    const top10 = Math.round(34 + (i / n) * 14 + wave(i, 7) * 3);
    return { d: new Date(t0 + i * DAY).toISOString().slice(0, 10), clicks, impressions, ctr: (clicks / impressions) * 100, position: 13.8 - (i / n) * 2.6 + wave(i, 5) * 0.6,
      nonBranded: Math.round(clicks * (0.52 + (i / n) * 0.08 + wave(i, 2) * 0.03)), top10, top3: Math.round(top10 * (0.28 + wave(i, 4) * 0.03)) };
  });
  const Q = [[word, 0.21, 1.2], [`${word} pricing`, 0.08, 1.6], [`${word} alternatives`, 0.06, 3.4], ["ai visibility tracker", 0.055, 6.8], [`${word} review`, 0.05, 2.1],
    ["track brand mentions in chatgpt", 0.045, 8.2], ["llm seo tool", 0.04, 9.6], ["generative engine optimization", 0.035, 11.4], ["ai search monitoring", 0.03, 7.3], ["chatgpt brand visibility", 0.026, 12.8]];
  const P = [["", 0.34, 3.1], ["pricing", 0.12, 4.4], ["blog/ai-visibility-guide", 0.09, 6.2], ["blog/geo-vs-seo", 0.07, 8.9], ["features", 0.05, 5.5],
    ["blog/track-chatgpt-mentions", 0.045, 9.8], ["alternatives", 0.04, 7.1], ["docs", 0.03, 12.2]];
  const clicks = daily.reduce((a, r) => a + r.clicks, 0), impressions = daily.reduce((a, r) => a + r.impressions, 0);
  const queries = Q.map(([k, s, position]) => ({ k, clicks: Math.round(clicks * s), impressions: Math.round(clicks * s * (14 + position * 4)), position }));
  const pages = P.map(([p, s, position]) => ({ k: site + p, clicks: Math.round(clicks * s), impressions: Math.round(clicks * s * (20 + position * 3)), position }));
  const moved = pages.map((p, i) => ({ k: p.k, clicks: p.clicks, before: Math.round(p.clicks * (i % 3 === 2 ? 1.28 : 0.74 + i * 0.03)) }));
  const growing = moved.filter((p) => p.clicks > p.before), declining = moved.filter((p) => p.clicks < p.before);
  const posW = queries.reduce((a, q) => a + q.position * q.impressions, 0), impQ = queries.reduce((a, q) => a + q.impressions, 0);
  return {
    connected: true, sample: true, site, from: daily[0].d, to: daily.at(-1).d, clicks, impressions, ctr: (clicks / impressions) * 100, position: posW / impQ,
    prev: { clicks: Math.round(clicks * 0.81), impressions: Math.round(impressions * 0.88) },
    nonBranded: queries.filter((q) => !q.k.includes(word)).reduce((a, q) => a + q.clicks, 0),
    top3: queries.filter((q) => q.position <= 3).length, top10: queries.filter((q) => q.position <= 10).length,
    growingCount: growing.length, decliningCount: declining.length, growing, declining, daily, queries, pages,
  };
}
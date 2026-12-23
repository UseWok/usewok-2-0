// External sources cited in the stored AI answers (the same citations Overview counts), for the Authority view:
// distinct domains, new and lost ones against the previous period, per-day totals and the five most cited domains' lines.
const DAY = 864e5;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };

function each(rows, brand, fn) {
  for (const r of rows) for (const c of r.citations || []) {
    const h = host(c?.url || (c?.domain && `https://${c.domain}`) || "");
    if (h && h !== brand && !h.endsWith("." + brand)) fn(h, r);
  }
}

export function citedSources({ cur, prev, brand, days, day0 }) {
  const count = new Map(), before = new Map(), domDays = new Map();
  const per = Array.from({ length: days }, () => ({ cn: 0, dom: new Set() }));
  each(cur, brand, (h, r) => {
    const i = Math.min(days - 1, Math.floor((r.t - day0) / DAY));
    count.set(h, (count.get(h) || 0) + 1);
    per[i].cn++; per[i].dom.add(h);
    const dd = domDays.get(h) || Array(days).fill(0); dd[i]++; domDays.set(h, dd);
  });
  each(prev, brand, (h) => before.set(h, (before.get(h) || 0) + 1));
  const hasPrevious = before.size > 0;
  return {
    cited: count.size,
    citations: [...count.values()].reduce((a, b) => a + b, 0),
    fresh: [...count.keys()].filter((d) => !before.has(d)).length,
    hasPrevious,
    top: [...count].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([domain, n]) => ({ domain, n, fresh: !before.has(domain) })),
    lost: [...before].filter(([d]) => !count.has(d)).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([domain, n]) => ({ domain, n })),
    daily: per.map((x) => ({ cn: x.cn, cd: x.dom.size })),
    sourceDays: [...domDays].map(([domain, dd]) => ({ domain, n: count.get(domain), days: dd })).sort((a, b) => b.n - a.n).slice(0, 5),
  };
}
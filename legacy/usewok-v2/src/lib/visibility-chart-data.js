/** Empty buckets stay empty; never carry an old measurement into a new period. */
export function competitorChartRows(scans, range, width = 900) {
  const hour = 3600000;
  const step = range.hourly ? hour : 86400000;
  const count = Math.max(1, Math.min(Math.ceil(range.span / step), Math.max(4, Math.min(40, Math.floor(width / 24)))));
  const sorted = scans.filter((scan) => {
    const time = new Date(scan.measured_at).getTime();
    return time >= range.start && time <= range.end;
  }).sort((a, b) => new Date(a.measured_at) - new Date(b.measured_at));
  return Array.from({ length: count }, (_, index) => {
    const from = range.start + index / count * range.span;
    const to = index === count - 1 ? range.end : range.start + (index + 1) / count * range.span;
    const scan = sorted.filter((entry) => {
      const time = new Date(entry.measured_at).getTime();
      return time >= from && (index === count - 1 ? time <= to : time < to);
    }).at(-1);
    if (!scan) return { at: to, empty: true, you: 0, them: 0 };
    const competitor = [...(scan.competitors || [])].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    return { at: to, src: scan.measured_at, you: scan.score ?? 0, them: competitor?.score ?? 0, who: competitor?.name };
  });
}
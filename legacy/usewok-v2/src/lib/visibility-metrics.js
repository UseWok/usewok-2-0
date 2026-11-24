const percent = (n, d) => d ? Math.round(100 * n / d) : null;
const measuredPosition = row => row.brand_named === true && Number.isFinite(row.position) && row.position > 0;

/** Mentions and positions have independent, explicitly measured denominators. */
export function mentionMetrics(responses, engines) {
  const totalNamed = responses.filter(row => row.brand_named === true).length;
  return engines.map(engine => {
    const list = responses.filter(row => row.engine === engine.id);
    const named = list.filter(row => row.brand_named === true).length;
    return { engine, checked: list.length, named, rate: percent(named, list.length), share: percent(named, totalNamed) };
  });
}

export function positionMetrics(responses) {
  const measured = responses.filter(measuredPosition);
  const counts = [1, 2, 3].map(rank => measured.filter(row => row.position === rank).length);
  counts.push(measured.filter(row => row.position > 3).length);
  return { checked: measured.length, unknown: responses.filter(row => row.brand_named === true && !measuredPosition(row)).length,
    average: measured.length ? measured.reduce((sum, row) => sum + row.position, 0) / measured.length : null,
    first: percent(counts[0], measured.length), counts, percentages: counts.map(count => percent(count, measured.length)) };
}

/** The responses arrive newest first; timestamps differ within a scan. */
export function trackedPrompts(responses) {
  const groups = new Map();
  [...responses].sort((a, b) => new Date(b.measured_at) - new Date(a.measured_at)).forEach(row => {
    if (!groups.has(row.prompt)) groups.set(row.prompt, { prompt: row.prompt, topic: row.topic, measured_at: row.measured_at, by: {} });
    const group = groups.get(row.prompt);
    if (!group.by[row.engine]) group.by[row.engine] = row;
  });
  return [...groups.values()];
}
/** Mention chart scale: the top dashed line sits at the next multiple of 25 above the best engine (min 25, max 100), so 11% is never a flea. */
export function mentionScale(rates = []) {
  const top = Math.max(0, ...rates.filter((v) => Number.isFinite(v)));
  return Math.min(100, Math.max(25, Math.ceil(top / 25) * 25));
}

const mean1 = (list) => list.length ? Math.round(10 * list.reduce((t, v) => t + v, 0) / list.length) / 10 : null;
/**
 * One AI Visibility card for a range: mean mention rate (1 decimal), mean measured position (1 decimal),
 * share of all checked answers that cite the site first (integer, also the footer figure), and per-engine rows.
 * Null means nothing was measured, never zero.
 */
export function visibilitySummary(responses, engines) {
  const named = responses.filter(row => row.brand_named === true).length;
  const positions = responses.filter(measuredPosition).map(row => row.position);
  const first = responses.filter(row => measuredPosition(row) && row.position === 1).length;
  const citation = percent(first, responses.length);
  return {
    checked: responses.length,
    mention: responses.length ? Math.round(1000 * named / responses.length) / 10 : null,
    position: mean1(positions),
    citation, citedFirst: citation,
    engines: engines.map(engine => {
      const list = responses.filter(row => row.engine === engine.id);
      return { id: engine.id, checked: list.length, mention: percent(list.filter(row => row.brand_named === true).length, list.length) ?? 0, position: mean1(list.filter(measuredPosition).map(row => row.position)) };
    }),
  };
}

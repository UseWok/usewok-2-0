import { describe, expect, it } from 'bun:test';
import { competitorChartRows } from './visibility-chart-data.js';
import { resolveRange } from './chart-range.js';

describe('calendar-aware competitor measurements', () => {
  const now = Date.UTC(2026, 10, 6, 12);
  const scans = [
    { measured_at: new Date(now - 10 * 86400000).toISOString(), score: 15, competitors: [{ name: 'Other', score: 60 }] },
    { measured_at: new Date(now - 2 * 3600000).toISOString(), score: 40, competitors: [{ name: 'Other', score: 50 }] },
  ];
  it('last 24 hours excludes the older measurement and does not invent repeated scores', () => {
    const rows = competitorChartRows(scans, resolveRange({ key: '24h' }, now));
    expect(rows.filter((row) => !row.empty)).toHaveLength(1);
    expect(rows.find((row) => !row.empty).you).toBe(40);
    expect(rows.filter((row) => row.empty)).toHaveLength(23);
  });
  it('changing the calendar changes actual included measurements', () => {
    expect(competitorChartRows(scans, resolveRange({ key: '7d' }, now)).filter((row) => !row.empty)).toHaveLength(1);
    expect(competitorChartRows(scans, resolveRange({ key: '30d' }, now)).filter((row) => !row.empty)).toHaveLength(2);
  });
  it('one and two day ranges use hourly buckets while narrow charts reduce density', () => {
    expect(resolveRange({ key: '24h' }, now).hourly).toBe(true);
    expect(resolveRange({ key: 'custom', from: '2026-11-04', to: '2026-11-05' }, now).hourly).toBe(true);
    expect(competitorChartRows(scans, resolveRange({ key: '30d' }, now), 320).length).toBe(13);
  });
});
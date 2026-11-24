import { expect, test } from 'bun:test';
import { eveningSyncPolicy } from '../../supabase/functions/_shared/evening-sync.js';
test('winter evening synchronization begins at 20:00 Paris, not a rolling 24-hour delay', () => {
  expect(eveningSyncPolicy(new Date('2026-10-27T18:59:00Z')).due).toBe(false);
  expect(eveningSyncPolicy(new Date('2026-10-27T19:00:00Z')).due).toBe(true);
});
test('summer evening synchronization preserves 20:00 Paris across daylight saving', () => {
  expect(eveningSyncPolicy(new Date('2026-07-01T17:59:00Z')).due).toBe(false);
  expect(eveningSyncPolicy(new Date('2026-07-01T18:00:00Z')).due).toBe(true);
});
test('manual resume and nightly synchronization use the same Paris day to avoid duplicate daily events', () => {
  expect(eveningSyncPolicy(new Date('2026-10-27T23:30:00Z')).date).toBe('2026-10-28');
  expect(eveningSyncPolicy(new Date('2026-10-27T19:00:00Z')).eventType).toBe('campaign.sync.nightly.2026-10-27');
});
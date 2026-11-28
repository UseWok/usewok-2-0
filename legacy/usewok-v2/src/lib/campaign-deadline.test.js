import { expect, test } from 'bun:test';
import { campaignDeadline, canPostponeCampaign } from './campaign-deadline';
import { briefState } from './work-items';

const order = { status: 'paid', starts_at: '2026-10-30T08:00:00Z' };
const now = Date.parse('2026-10-30T09:00:00Z');
test('the normal automatic start remains exactly 48 hours', () => {
  expect(campaignDeadline(order)).toBe(Date.parse('2026-11-01T08:00:00Z'));
});
test('a backdated access date never shortens the 48 hours after purchase', () => {
  expect(campaignDeadline({ ...order, starts_at:'2026-10-20T08:00:00Z', purchased_at:'2026-10-30T13:44:38Z' })).toBe(Date.parse('2026-11-01T13:44:38Z'));
});
test('admin postponement preserves the precise date, minute and timezone', () => {
  const postponed = { ...order, brief_deadline_at: '2026-11-04T16:37:00+01:00' };
  expect(campaignDeadline(postponed)).toBe(Date.parse('2026-11-04T15:37:00Z'));
  expect(briefState(postponed, Date.parse('2026-11-02T10:00:00Z')).open).toBe(true);
  expect(briefState(postponed, Date.parse('2026-11-04T15:37:00Z')).open).toBe(false);
});
test('admin can move the start to any other future date, earlier or later', () => {
  expect(canPostponeCampaign(order, '2026-11-03T16:37:00+01:00', now)).toBe(true);
  expect(canPostponeCampaign(order, '2026-11-01T07:00:00Z', now)).toBe(true);
  expect(canPostponeCampaign(order, '2026-11-01T08:00:00Z', now)).toBe(false);
  expect(canPostponeCampaign(order, '2026-10-29T12:00:00Z', now)).toBe(false);
  expect(canPostponeCampaign(order, 'invalid', now)).toBe(false);
});
test('already-started, unpaid and archived campaigns cannot be postponed', () => {
  const later = '2026-11-03T12:00:00Z';
  expect(canPostponeCampaign({ ...order, brief_locked_at: order.starts_at }, later, now)).toBe(false);
  expect(briefState({ ...order, brief_locked_at: order.starts_at, brief_deadline_at: later }, now).open).toBe(false);
  expect(canPostponeCampaign({ ...order, status: 'pending' }, later, now)).toBe(false);
  expect(canPostponeCampaign({ ...order, archived_at: order.starts_at }, later, now)).toBe(false);
});
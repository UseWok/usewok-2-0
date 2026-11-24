import { expect, test } from 'bun:test';
import { canReadWork, needsApprovalChoice, publicWorkLink, reviewNeighbor } from './work-review.js';
test('completed Firenum does not ask for a retroactive approval choice', () => {
  expect(needsApprovalChoice({ status: 'paid', fulfillment_status: 'completed', review_mode_chosen_at: null })).toBe(false);
  expect(needsApprovalChoice({ status: 'paid', fulfillment_status: 'active', review_mode_chosen_at: null })).toBe(true);
});
const rows = [
  {id:'a', deliverableId:'a', phase:'ready_for_review', kind:'Article'},
  {id:'b', deliverableId:'b', phase:'approved', kind:'Article'},
  {id:'c', deliverableId:'c', phase:'ready_for_review', kind:'Social'},
];
test('left/right review navigation skips approved items and stops at boundaries', () => {
  expect(reviewNeighbor(rows, 'a', 1)?.id).toBe('c');
  expect(reviewNeighbor(rows, 'c', -1)?.id).toBe('a');
  expect(reviewNeighbor(rows, 'a', -1)).toBeNull();
  expect(reviewNeighbor(rows, 'c', 1)).toBeNull();
});
test('reviewed items are not revisited while refreshed rows are arriving', () => {
  expect(reviewNeighbor(rows, 'a', 1, new Set(['c']))).toBeNull();
});
test('written articles and posts remain available for read-only preview', () => {
  expect(canReadWork(rows[1])).toBe(true);
  expect(canReadWork({...rows[2], phase:'published'})).toBe(true);
  expect(canReadWork(rows[0])).toBe(true);
});
test('Open uses only a genuine web destination', () => {
  expect(publicWorkLink('https://firenum.com/article')).toBe('https://firenum.com/article');
  expect(publicWorkLink('javascript:alert(1)')).toBeNull();
  expect(publicWorkLink(null)).toBeNull();
  expect(publicWorkLink('https://username:password@example.com/')).toBeNull();
});
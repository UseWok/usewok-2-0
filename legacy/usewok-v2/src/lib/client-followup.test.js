import { expect, test } from 'bun:test';
import { FOLLOWUP_DAYS, emailEligibility, followupDue, followupMailto } from './client-followup.js';
const state = { enabled: true, current_day: 21, steps: [], evidence: {} };
const step = (day) => FOLLOWUP_DAYS.find((s) => s.day === day);
test('J0, J1, J3 and J7 emails are due independently for each client', () => {
  expect(followupDue({ ...state, current_day: 0 }).filter((s) => s.email_due).map((s) => s.day)).toEqual([0]);
  expect(followupDue({ ...state, current_day: 3 }).filter((s) => s.email_due).map((s) => s.day)).toEqual([0, 1, 3]);
  expect(emailEligibility(step(7), { ...state, current_day: 6 }).allowed).toBe(false);
});
test('pausing disables all work and email reminders', () => {
  expect(followupDue({ ...state, enabled: false })).toEqual([]);
  expect(emailEligibility(step(0), { ...state, enabled: false }).allowed).toBe(false);
});
test('J2 requires an indispensable missing reply', () => {
  expect(emailEligibility(step(2), state).allowed).toBe(false);
  expect(emailEligibility(step(2), { ...state, missing_reply: true }).allowed).toBe(true);
});
test('J5 requires the actual published article URL', () => {
  expect(emailEligibility(step(5), state).allowed).toBe(false);
  expect(emailEligibility(step(5), { ...state, evidence: { seo_url: 'https://usewok.com/blog/real-article' } }).allowed).toBe(false);
  expect(followupMailto('client@example.com', step(5), { ...state, steps: [{ day: 5, work_done_at: '2026-10-20' }], evidence: { seo_url: 'https://usewok.com/blog/real-article' } })).toContain(encodeURIComponent('https://usewok.com/blog/real-article'));
});
test('J10 email requires a changed promised result or deadline', () => {
  expect(emailEligibility(step(10), state).allowed).toBe(false);
  expect(emailEligibility(step(10), { ...state, result_changed: true }).allowed).toBe(true);
});
test('J12 email requires a problem to announce', () => {
  expect(emailEligibility(step(12), state).allowed).toBe(false);
  expect(emailEligibility(step(12), { ...state, problem: true }).allowed).toBe(true);
});
test('J17 closure requires every publication verified', () => {
  expect(emailEligibility(step(17), { ...state, evidence: { all_live: true } }).allowed).toBe(false);
  expect(emailEligibility(step(17), { ...state, all_verified: true }).allowed).toBe(true);
});
test('J21 commercial email requires a recorded closure, not completed work', () => {
  expect(emailEligibility(step(21), { ...state, steps: [{ day: 17, work_done_at: '2026-10-20' }] }).allowed).toBe(false);
  expect(followupDue(state).some((s) => s.day === 21)).toBe(false);
  expect(emailEligibility(step(21), { ...state, steps: [{ day: 17, email_sent_at: '2026-10-20' }] }).allowed).toBe(true);
});
test('J4, J6, J8, J9, J11 and J13–J16 never schedule an email', () => {
  expect(FOLLOWUP_DAYS.filter((s) => !s.mail).map((s) => s.day)).toEqual([4, 6, 8, 9, 11, 13, 14, 15, 16]);
});
test('recorded emails are not suggested again and invalid recipients are rejected', () => {
  expect(emailEligibility(step(0), { ...state, steps: [{ day: 0, email_sent_at: '2026-10-20' }] }).allowed).toBe(false);
  expect(followupMailto('injected\nrecipient@example.com', step(0), state)).toBeNull();
});
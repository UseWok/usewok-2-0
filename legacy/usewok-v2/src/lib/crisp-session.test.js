import { expect, test } from 'bun:test';
import { bindCrispSession, clearCrispSession, deliverCrispWelcome, showCrispWelcome } from './crisp-session';

test('account changes set a distinct private token before the old session resets', () => {
  const events=[];
  const target={CRISP_TOKEN_ID:'account-a-private-token',document:{getElementById:()=>true},$crisp:{push:command=>events.push({command,token:target.CRISP_TOKEN_ID})}};
  expect(bindCrispSession(target,'account-b-private-token')).toBe(true);
  expect(events[0].command).toEqual(['do','chat:hide']);
  expect(events[1]).toEqual({command:['do','session:reset'],token:'account-b-private-token'});
});
test('same account navigation never resets existing history', () => {
  const target={CRISP_TOKEN_ID:'same-private-token',$crisp:[]};
  expect(bindCrispSession(target,'same-private-token')).toBe(false);
  expect(target.$crisp).toHaveLength(0);
});
test('logout clears continuity before reset and hides the old chat', () => {
  const target={CRISP_TOKEN_ID:'private-token',$crisp:[]};
  clearCrispSession(target);
  expect(target.CRISP_TOKEN_ID).toBeUndefined();
  expect(target.$crisp).toEqual([['do','chat:hide'],['do','session:reset']]);
});
test('new private conversation gets exactly one greeting across reopening', () => {
  const queue=[];queue.get=()=> 'conversation-one';queue.is=()=> false;
  const target={$crisp:queue};const shown=new Set();
  expect(showCrispWelcome(target,shown)).toBe(true);
  expect(showCrispWelcome(target,shown)).toBe(false);
  expect(queue[0]).toEqual(['do','message:show',['text','How can we help with UseWok?']]);
});
test('ongoing conversation never receives a replacement welcome', () => {
  const queue=[];queue.get=()=> 'existing-conversation';queue.is=()=> true;
  expect(showCrispWelcome({$crisp:queue},new Set())).toBe(false);
  expect(queue).toHaveLength(0);
});test('server-delivered welcome is never also shown locally, even after coming back', async () => {
  const queue=[];queue.get=()=> 'session_x';queue.is=()=> false;
  expect(await deliverCrispWelcome({$crisp:queue},new Set(),async()=> 'sent')).toBe('sent');
  expect(await deliverCrispWelcome({$crisp:queue},new Set(),async()=> 'already_sent')).toBe('already_sent');
  expect(queue).toHaveLength(0);
});
test('when the server cannot deliver, no second automatic message is added on top of the chat greeting', async () => {
  const queue=[];queue.get=()=> 'session_y';queue.is=()=> false;const shown=new Set();
  expect(await deliverCrispWelcome({$crisp:queue},shown,async()=> 'not_configured')).toBe('unavailable');
  expect(await deliverCrispWelcome({$crisp:queue},shown,async()=> 'unavailable')).toBe('skipped');
  expect(queue).toHaveLength(0);
});

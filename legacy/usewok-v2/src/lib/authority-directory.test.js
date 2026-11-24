import { test, expect } from 'bun:test';
import { AUTHORITY_PRICE_CENTS, authorityNeedsConfirmation, paidAuthorityInvoice, subscriptionBlocksPurchase, authorityPurchaseRoute,authoritySubscriptionMatches } from '../../supabase/functions/_shared/authority-rules.js';
import { directoryIdentity, publicAddress } from '../../supabase/functions/_shared/directory-rules.js';
import { verifiedWorkspaceProgress } from './workspace-progress.js';
import { agentCanReadDirectory } from '../../supabase/functions/_shared/agent-access.js';
test('Authority costs $49 monthly and saved-card purchase needs explicit consent', () => {
  expect(AUTHORITY_PRICE_CENTS).toBe(4900);
  expect(authorityNeedsConfirmation('purchase', true, false)).toBe(true);
  expect(authorityNeedsConfirmation('purchase', true, true)).toBe(false);
});
test('only paid first invoices and renewals can start monthly fulfillment', () => {
  expect(paidAuthorityInvoice({ status:'paid', billing_reason:'subscription_create' })).toBe(true);
  expect(paidAuthorityInvoice({ status:'paid', billing_reason:'subscription_cycle' })).toBe(true);
  expect(paidAuthorityInvoice({ status:'open', billing_reason:'subscription_cycle' })).toBe(false);
});
test('cancelled subscription retains its paid period, never starts duplicate billing', () => {
  expect(subscriptionBlocksPurchase({status:'canceled',current_period_end:200},100)).toBe(true);
  expect(subscriptionBlocksPurchase({status:'canceled',current_period_end:99},100)).toBe(false);
});
test('listing URLs preserve client paths and exclude credentials/private hosts', () => {
  expect(directoryIdentity('https://spacesphere.sygnito.com/en').slug).toBe('spacesphere-sygnito-com-en');
  expect(directoryIdentity('http://127.0.0.1')).toBeNull();
  expect(directoryIdentity('https://user:pass@cardjar.app')).toBeNull();
  expect(publicAddress('10.1.2.3')).toBe(false);
  expect(publicAddress('169.254.169.254')).toBe(false);
  expect(publicAddress('2606:4700::1111')).toBe(true);
  expect(publicAddress('2002:7f00:1::')).toBe(false);
  expect(publicAddress('::ffff:127.0.0.1')).toBe(false);
  expect(directoryIdentity('http://localhost./')).toBeNull();
});
test('progress counts submitted, published and client-approved work', () => {
  expect(verifiedWorkspaceProgress([], [{id:'1',status:'approved'},{id:'2',status:'published',public_url:'https://cardjar.app'}])).toEqual({total:2,done:2,percent:100});
  expect(verifiedWorkspaceProgress([], [{id:'3',status:'live'}]).percent).toBe(100);
  expect(verifiedWorkspaceProgress([], [{id:'4',status:'planned'}]).percent).toBe(0);
});
test('a resumed purchase never changes route when a card disappears or appears',()=>{
  expect(authorityPurchaseRoute({stripe_subscription_id:'sub_1'},false)).toBe('saved_card');
  expect(authorityPurchaseRoute({stripe_session_id:'cs_1'},true)).toBe('checkout');
  expect(authorityPurchaseRoute({purchase_route:'checkout'},true)).toBe('checkout');
});
test('subscription recovery must match user, workspace and billing customer',()=>{
  const sub={customer:'cus_1',metadata:{userId:'user_1',parentOrderId:'workspace_1'}};
  expect(authoritySubscriptionMatches(sub,'user_1','workspace_1','cus_1')).toBe(true);
  expect(authoritySubscriptionMatches(sub,'user_1','workspace_2','cus_1')).toBe(false);
  expect(authoritySubscriptionMatches(sub,'user_2','workspace_1','cus_1')).toBe(false);
});
test('a client provisioning key can retrieve its own directory URL, never another workspace',()=>{
  const key={scopes:['clients:write'],workspace_ids:['own']};
  expect(agentCanReadDirectory(key,'own')).toBe(true);
  expect(agentCanReadDirectory(key,'other')).toBe(false);
  expect(agentCanReadDirectory({scopes:['blog:read'],workspace_ids:['own']},'own')).toBe(false);
});
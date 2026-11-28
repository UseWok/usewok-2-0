import {expect,test} from 'bun:test';
import {genuineAutomationOrder,automationLaunched,receiverAllowed,sameAutomationContext,validAutomationAck,supersedeAutomationJob} from '../../supabase/functions/_shared/automation-rules.js';
test('only a real active live purchase can be replayed, never free or test activation',()=>{
 const order={status:'paid',customer_id:'client',organization_id:'company',environment:'live',payment_source:'stripe',amount_paid_cents:8900,stripe_checkout_session_id:'verified-session'};
 expect(genuineAutomationOrder(order)).toBe(true);
 for(const patch of [{environment:'sandbox'},{payment_source:'complimentary'},{amount_paid_cents:0},{status:'refunded'},{archived_at:'2026-10-26'},{stripe_checkout_session_id:null}])expect(genuineAutomationOrder({...order,...patch})).toBe(false);
});
test('a saved direction change cannot reuse an older event context',()=>{
 const first='a'.repeat(64),latest='b'.repeat(64);
 expect(sameAutomationContext(first,first)).toBe(true);
 expect(sameAutomationContext(first,latest)).toBe(false);
 expect(sameAutomationContext(undefined,undefined)).toBe(false);
});
test('private automation data goes only to the named HTTPS receiver, never a homepage or redirect',()=>{
 expect(receiverAllowed('https://wok-flow-ops.base44.app/functions/usewokWebhook','operator')).toBe(true);
 expect(receiverAllowed('https://pub-flow-core.base44.app/functions/usewokWebhook','publishing')).toBe(true);
 for(const url of ['https://valtonmail.com/functions/receiveUseWok','https://wok-flow-ops.base44.app/','https://evil.com/functions/usewokWebhook','http://wok-flow-ops.base44.app/functions/usewokWebhook','https://wok-flow-ops.base44.app@evil.com/functions/usewokWebhook','https://pub-flow-core.base44.app/functions/usewokWebhook'])expect(receiverAllowed(url,'operator')).toBe(false);
});
test('demonstration workspaces are never eligible for external automation',()=>{
 expect(genuineAutomationOrder({status:'paid',customer_id:'admin',organization_id:'demo-organization',payment_source:'demo',amount_paid_cents:0})).toBe(false);
});
test('authorized complimentary invitations use the same live launch pipeline without a Stripe payment',()=>{
 const order={status:'paid',customer_id:'client',organization_id:'company',environment:'live',payment_source:'complimentary',amount_paid_cents:0,metadata:{activation_source:'authorized_complimentary',activated_by:'admin'}};
 expect(genuineAutomationOrder(order)).toBe(true);
 expect(genuineAutomationOrder({...order,metadata:{}})).toBe(false);
 expect(genuineAutomationOrder({...order,environment:'sandbox'})).toBe(false);
});
test('production dispatch requires preparation and manual or 48-hour campaign launch',()=>{
 const order={status:'paid',customer_id:'client',organization_id:'company',environment:'live',payment_source:'stripe',amount_paid_cents:8900,stripe_checkout_session_id:'verified-session'};
 expect(automationLaunched(order)).toBe(false);
 expect(automationLaunched({...order,automation_prepared_at:'2026-10-26T13:00:00Z'})).toBe(false);
 expect(automationLaunched({...order,automation_prepared_at:'2026-10-26T13:00:00Z',brief_locked_at:'2026-10-26T15:00:00Z'})).toBe(true);
});
test('receiver acknowledgement must match the exact workspace and event, not HTTP success alone',()=>{
 const sent={event_id:'event',workspace_id:'owned'};
 expect(validAutomationAck({accepted:true,...sent},sent)).toBe(true);
 for(const ack of [null,{ok:true},{accepted:true,event_id:'other',workspace_id:'owned'},{accepted:true,event_id:'event',workspace_id:'other'}])expect(validAutomationAck(ack,sent)).toBe(false);
});
test('new saved direction preserves the exact Operator revision event before retiring its old job',async()=>{
 const calls=[]; const event='content.revision.aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.r2';
 const result=await supersedeAutomationJob({workspace_id:'owned',event_type:event},async(w,e)=>{calls.push([w,e]);return {error:null};},async p=>calls.push(p.status));
 expect(calls).toEqual([['owned',event],'failed']); expect(result).toEqual({outcome:'superseded',accepted:false});
});
test('a failed replacement enqueue never retires a recoverable revision',async()=>{
 let retired=false;
 await expect(supersedeAutomationJob({workspace_id:'owned',event_type:'content.revision.id.r2'},async()=>({error:new Error('enqueue failed')}),async()=>{retired=true;})).rejects.toThrow('enqueue failed');
 expect(retired).toBe(false);
});
test('a timed pause stops already-launched production until the exact resume time',()=>{
 const order={status:'paid',customer_id:'client',organization_id:'company',environment:'live',payment_source:'stripe',amount_paid_cents:8900,stripe_checkout_session_id:'verified-session',automation_prepared_at:'2026-10-29T12:00:00Z',brief_locked_at:'2026-10-29T13:00:00Z',automation_paused_until:'2026-10-30T09:00:00Z'};
 expect(automationLaunched(order,Date.parse('2026-10-30T08:59:59Z'))).toBe(false);
 expect(automationLaunched(order,Date.parse('2026-10-30T09:00:00Z'))).toBe(true);
 expect(automationLaunched({...order,automation_paused:true},Date.parse('2026-10-30T10:00:00Z'))).toBe(false);
});
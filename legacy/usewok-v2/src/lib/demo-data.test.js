import {expect,test} from 'bun:test';
import {createDemoData,requestDemoPayout,reviewDemoDeliverable,isDemoId} from './demo-data';
test('demo workspaces do not contain real payment references or database identifiers',()=>{
 const d=createDemoData('account',Date.UTC(2026,9,26));
 expect(d.order.payment_source).toBe('demo');expect(d.order.amount_paid_cents).toBe(0);
 expect(d.order.stripe_checkout_session_id).toBeUndefined();
 expect([d.order.id,...d.rows.map(r=>r.id),...d.items.map(r=>r.id)].every(isDemoId)).toBe(true);
});
test('rich demo slots are unique and belong only to the demonstration',()=>{
 const d=createDemoData('admin');const ids=[...d.rows,...d.items].map(r=>r.id);
 expect(new Set(ids).size).toBe(ids.length);expect(d.rows.length).toBe(47);expect(d.items.length).toBe(30);
 expect(d.rows.every(r=>r.workspace_id===d.order.id)).toBe(true);
});
test('referral demonstration shows the real $50 threshold without inventing available server balances',()=>{
 const r=createDemoData('account').referral;
 expect(r.payout_minimum_cents).toBe(5000);expect(r.demo).toBe(true);
 expect(r.earned_cents).toBe(r.pending_cents+r.ready_cents+r.paid_cents);
 expect(r.clicks_daily.length).toBe(30);expect(r.code).toBe('demo-northstar');
});
test('demo approval updates only demo state and never publishes',()=>{
 const rows=createDemoData('admin').rows;const updated=reviewDemoDeliverable(rows,rows[0].id,'approve');
 expect(rows[0].status).toBe('needs_review');expect(updated[0].status).toBe('approved');
 expect(updated[0].approved_version).toBe(1);expect(updated[0].published_at).toBeNull();
 expect(reviewDemoDeliverable(rows,'real-id','approve')).toBe(rows);
});
test('demonstration payout accepts $50 but not $49.99 and cannot be duplicated',()=>{
 const original=createDemoData('admin').referral;
 const below={...original,ready_cents:4999};
 expect(requestDemoPayout(below)).toBe(below);
 const accepted=requestDemoPayout({...original,ready_cents:5000});
 expect(accepted.ready_cents).toBe(0);
 expect(accepted.payouts[0].amount_cents).toBe(5000);
 expect(accepted.payouts[0].status).toBe('requested');
 expect(requestDemoPayout({...accepted,ready_cents:5000}).payouts).toHaveLength(2);
 expect(original.ready_cents).toBe(26220);
 expect(requestDemoPayout({...original,demo:false}).payouts).toEqual(original.payouts);
});test('demo posts history fills Posts per day for the last and previous 30 days',async()=>{
 const {buildOverviewCanvas}=await import('./overview-canvas');
 const now=Date.UTC(2026,10,8,12);const d=createDemoData('account',now);
 const c=buildOverviewCanvas({order:d.order,work:[],postHistory:d.post_history,range:{key:'30d'},now});
 expect(c.posts.total).toBeGreaterThan(0);expect(c.posts.previous).toBeGreaterThan(0);
 expect(c.posts.days.filter(Boolean).length).toBeGreaterThan(15);
 expect(c.stats[1][1]).toBe(d.post_history.length);
 const week=buildOverviewCanvas({order:d.order,work:[],postHistory:d.post_history,range:{key:'7d'},now});
 expect(week.posts.total).toBeLessThan(c.posts.total);
});

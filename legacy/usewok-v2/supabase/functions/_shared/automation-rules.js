export function genuineAutomationOrder(order) {
 if (!order || order.status !== 'paid' || order.archived_at || !order.customer_id || !order.organization_id || order.environment !== 'live') return false;
 if (order.payment_source === 'complimentary') return order.automation_test === true || (order.metadata?.activation_source === 'authorized_complimentary' && Boolean(order.metadata?.activated_by));
 return Boolean(order.payment_source === 'stripe' && Number(order.amount_paid_cents)>0 && (order.stripe_checkout_session_id || order.stripe_invoice_id));
}
export function automationLaunched(order, now = Date.now()) { return genuineAutomationOrder(order) && Boolean(order.automation_prepared_at && order.brief_locked_at) && !order.automation_paused && !(Date.parse(order.automation_paused_until) > now); }
export function receiverAllowed(value, target) {
 try { const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password && !u.port && u.pathname!=='/' && !u.hash && !u.search && u.hostname===(target==='operator'?'wok-flow-ops.base44.app':'pub-flow-core.base44.app'); } catch { return false; }
}
/** A superseded context cannot be delivered under an earlier event identity. */
export function sameAutomationContext(jobHash, currentHash) {
 return typeof jobHash === 'string' && jobHash.length === 64 && jobHash === currentHash;
}
/** Receipt acceptance is not content completion; identity must match exactly. */
export function validAutomationAck(ack, sent) {
 return ack?.accepted === true && ack.event_id === sent.event_id && ack.workspace_id === sent.workspace_id;
}
/** Enqueue before retiring the old lease; keep revision identity and Operator-only routing. */
export async function supersedeAutomationJob(job, enqueue, retire) {
 const { error } = await enqueue(job.workspace_id, job.event_type);
 if (error) throw error;
 await retire({ status: 'failed', attempts: 100, last_error: 'Superseded by the same event with current saved direction.' });
 return { outcome: 'superseded', accepted: false };
}
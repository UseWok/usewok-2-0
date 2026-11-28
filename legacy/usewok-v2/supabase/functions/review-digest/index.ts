import { createClient } from 'npm:@supabase/supabase-js@2'
import { authenticateCronRequest } from '../_shared/cron-auth.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'
import { completionReport } from '../_shared/campaign-report.js'

// Daily: approve content left 7 days without reply, then send each client in
// "I review" mode at most one email per day listing what awaits them.
Deno.serve(async (req) => {
  const authFailure = authenticateCronRequest(req)
  if (authFailure) return authFailure

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
  const { data: approved, error: approveError } = await db.rpc('approve_stale_reviews')
  if (approveError) console.error('approve_stale_reviews failed', approveError.message)

  const { data: rows, error } = await db
    .from('deliverables')
    .select('order_id, orders!inner(customer_email,status,archived_at,auto_approve_content,automation_test)')
    .eq('status', 'needs_review').eq('customer_visible', true)
    .eq('orders.status', 'paid').is('orders.archived_at', null).eq('orders.auto_approve_content', false)
  if (error) return Response.json({ error: error.message }, { status: 500 })

  const byOrder = new Map<string, { email: string; count: number }>()
  for (const r of rows || []) {
    const o = r.orders as { customer_email?: string; automation_test?: boolean }
    if (!o?.customer_email || o.automation_test) continue
    const cur = byOrder.get(r.order_id) || { email: o.customer_email, count: 0 }
    cur.count++; byOrder.set(r.order_id, cur)
  }

  const day = new Date().toISOString().slice(0, 10)
  let sent = 0
  for (const [orderId, { email, count }] of byOrder) {
    try {
      const r = await sendTemplateEmail('content-awaiting-review', email, {
        templateData: { count }, idempotencyKey: `review-digest-${orderId}-${day}`,
      })
      if (r.sent) sent++
    } catch (e) { console.error('digest failed', orderId, e instanceof Error ? e.message : e) }
  }
  // One completion event per order, only when all purchased work has real evidence.
  let reports = 0
  const { data: ended, error: endedError } = await db.from('orders').select('id,customer_email,automation_test,product_revision_id,metadata,organizations(name)')
    .eq('status', 'paid').is('archived_at', null).is('campaign_report_sent_at', null).eq('automation_test', false)
    .lte('ends_at', new Date().toISOString()).order('ends_at').limit(100)
  if (endedError) return Response.json({ error: endedError.message }, { status: 500 })
  for (const o of ended || []) {
    if (!o.customer_email || o.automation_test) continue
    try {
      const [done, items, catalog, custom] = await Promise.all([
        db.from('deliverables').select('type,status,public_url').eq('workspace_id', o.id).eq('customer_visible', true),
        db.from('order_delivery_items').select('status,completed_at,verified_at,proof_url,proof_note,resource_snapshot').eq('order_id', o.id).eq('customer_visible', true),
        db.from('product_resource_rules').select('feature_type,quantity').eq('product_revision_id', o.product_revision_id).eq('active', true),
        db.from('order_custom_rules').select('feature_type,quantity').eq('order_id', o.id),
      ])
      const counts = completionReport({ deliverables: done.data || [], items: items.data || [], rules: custom.data?.length ? custom.data : catalog.data || [], failed: Boolean(done.error || items.error || catalog.error || custom.error) })
      if (!counts) continue
      const r = await sendTemplateEmail('campaign-report', o.customer_email, {
        templateData: { company: (o.organizations as { name?: string } | null)?.name, ...counts, workspaceUrl: `https://usewok.com/app?workspace=${o.id}` },
        idempotencyKey: `campaign-report-${o.id}`,
      })
      const { error: markError } = await db.from('orders').update({ campaign_report_sent_at: new Date().toISOString() }).eq('id', o.id).is('campaign_report_sent_at', null)
      if (markError) throw markError
      if (r.sent) reports++
    } catch (e) { console.error('report failed', o.id, e instanceof Error ? e.message : e) }
  }
  return Response.json({ ok: true, approved: approved ?? 0, emailed: sent, reports })
})

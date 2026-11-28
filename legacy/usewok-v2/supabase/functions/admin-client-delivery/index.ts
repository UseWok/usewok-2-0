import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3.25.76'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'
import { DATAFAST_BY_PACK, packIncludesAddon } from '../_shared/client-addons.ts'
import { sendRecordedDelivery } from '../_shared/delivery-email.js'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

const service = () =>
  createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

async function requireAdmin(db: ReturnType<typeof service>, req: Request) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (!token) throw new Error('Sign in to continue.')
  const { data, error } = await db.auth.getUser(token)
  if (error || !data.user) throw new Error('Sign in to continue.')
  const { data: isAdmin, error: roleError } = await db.rpc('has_role', { _user_id: data.user.id, _role: 'admin' })
  if (roleError || !isAdmin) throw new Error('Administrator access required.')
  return data.user
}

const digest = async (v: unknown) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(v)))
  return Array.from(new Uint8Array(buf)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Client email first, then an internal copy to the admin who sent it. Same content ⇒ same key ⇒ never sent twice.
async function deliverEmail(template: string, to: string, adminEmail: string | undefined, templateData: Record<string, unknown>, key: string) {
  const result = await sendTemplateEmail(template, to, { templateData, idempotencyKey: key })
  let internalSent = false;
  if (adminEmail && adminEmail.toLowerCase() !== to.toLowerCase()) {
    try { internalSent = (await sendTemplateEmail(template, adminEmail, { templateData, idempotencyKey: `${key}-internal` })).sent; }
    catch { console.error('Internal delivery email was not confirmed.'); }
  }
  return { ...result, internalSent }
}

const DeliverVideo = z.object({
  action: z.literal('deliver_video'),
  orderId: z.string().uuid(),
  videoUrl: z.string().url().max(500).refine((v) => /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//.test(v), 'A YouTube URL is required'),
})
const DeliverPremiumLaunch = z.object({
  action: z.literal('deliver_premium_launch'),
  orderId: z.string().uuid(),
  links: z.array(z.object({
    platform: z.string().trim().min(1).max(80),
    url: z.string().url().max(500),
  }).strict()).min(1).max(5),
})
const SendDatafastSetup = z.object({
  action: z.literal('send_datafast_setup'),
  orderId: z.string().uuid(),
})
const Body = z.discriminatedUnion('action', [DeliverVideo, DeliverPremiumLaunch, SendDatafastSetup])

async function loadOrder(db: ReturnType<typeof service>, orderId: string) {
  const { data, error } = await db
    .from('orders')
    .select('id,customer_email,status,archived_at,purchased_at,environment,organizations(name),products(code,name)')
    .eq('id', orderId)
    .maybeSingle()
  if (error || !data) throw new Error('Order not found.')
  if (data.status !== 'paid' || data.archived_at) throw new Error('Only active paid orders can receive deliveries.')
  return data
}

async function upsertDelivery(db: ReturnType<typeof service>, row: Record<string, unknown>) {
  const { error } = await db
    .from('client_addon_deliveries')
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: 'order_id,addon' })
  if (error) throw new Error('The delivery could not be saved.')
}

async function confirmEmail(db: ReturnType<typeof service>, orderId: string, addon: string) {
  const { error } = await db.from('client_addon_deliveries').update({ emailed_at: new Date().toISOString() }).eq('order_id', orderId).eq('addon', addon);
  if (error) throw new Error('The email was sent, but its receipt could not be saved. Retry the same delivery to recover it.');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const db = service()
    const admin = await requireAdmin(db, req)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'Invalid request.', details: parsed.error.flatten().fieldErrors }, 400)
    const input = parsed.data

    const order = await loadOrder(db, input.orderId)
    const packCode = (order.products as { code?: string } | null)?.code || 'growth'
    const company = (order.organizations as { name?: string } | null)?.name || undefined
    const email = order.customer_email
    if (!email) throw new Error('This order has no customer email.')

    if (input.action === 'deliver_video') {
      if (!packIncludesAddon(packCode, 'youtube_video')) throw new Error('This pack does not include a YouTube video.')
      await upsertDelivery(db, {
        order_id: order.id, addon: 'youtube_video', status: 'delivered',
        payload: { video_url: input.videoUrl }, delivered_at: new Date().toISOString(),
      })
      const result = await deliverEmail('video-ready', email, admin.email, { company, videoUrl: input.videoUrl }, `video-ready-${order.id}-${await digest(input.videoUrl)}`)
      if (result.sent) await confirmEmail(db, order.id, 'youtube_video');
      return json({ ok: true, emailed: result.sent, internalEmailed: result.internalSent })
    }

    if (input.action === 'deliver_premium_launch') {
      if (!packIncludesAddon(packCode, 'premium_launch')) throw new Error('This pack does not include Premium Launch.')
      await upsertDelivery(db, {
        order_id: order.id, addon: 'premium_launch', status: 'delivered',
        payload: { links: input.links }, delivered_at: new Date().toISOString(),
      })
      const result = await deliverEmail('premium-launch-live', email, admin.email, { company, links: input.links }, `premium-launch-${order.id}-${await digest(input.links)}`)
      if (result.sent) await confirmEmail(db, order.id, 'premium_launch');
      return json({ ok: true, emailed: result.sent, internalEmailed: result.internalSent })
    }

    // send_datafast_setup
    const datafast = DATAFAST_BY_PACK[packCode]
    if (!datafast) throw new Error('This pack does not include DataFast.')
    const { data: existing, error: existingError } = await db.from('client_addon_deliveries').select('status,payload').eq('order_id', order.id).eq('addon', 'datafast').maybeSingle()
    if (existingError) throw new Error('The existing DataFast delivery could not be checked. No email was sent.');
    if (['claimed','claiming','claim_pending'].includes(existing?.status || '') || existing?.payload?.activated_at) throw new Error('The DataFast credit is claimed, processing, or the month is activated.');
    const result = await sendRecordedDelivery({ prepare: () => upsertDelivery(db, {
      order_id: order.id, addon: 'datafast', status: 'delivered',
      payload: { ...(existing?.payload || {}), plan: datafast.plan, value_cents: datafast.valueCents, setup_url: 'https://datafast.io' },
      delivered_at: new Date().toISOString(),
    }), send: () => deliverEmail('datafast-setup', email, admin.email, { company, plan: datafast.plan, workspaceUrl: `https://usewok.com/app/work?workspace=${order.id}` }, `datafast-setup-${order.id}`), confirm: () => confirmEmail(db, order.id, 'datafast') });
    return json({ ok: true, emailed: result.sent, internalEmailed: result.internalSent })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'The delivery failed.'
    const status = /Sign in|Administrator/.test(message) ? 401 : 400
    return json({ error: message }, status)
  }
})

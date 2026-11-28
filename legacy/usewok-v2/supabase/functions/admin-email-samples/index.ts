import * as React from 'npm:react@18.3.1'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { TEMPLATES } from '../_shared/transactional-email-templates/registry.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'
import { SignupEmail } from '../_shared/email-templates/signup.tsx'
import { InviteEmail } from '../_shared/email-templates/invite.tsx'
import { MagicLinkEmail } from '../_shared/email-templates/magic-link.tsx'
import { RecoveryEmail } from '../_shared/email-templates/recovery.tsx'
import { EmailChangeEmail } from '../_shared/email-templates/email-change.tsx'
import { ReauthenticationEmail } from '../_shared/email-templates/reauthentication.tsx'

const headers = { ...corsHeaders, 'Content-Type': 'application/json' }
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers })
const URL_ = 'https://usewok.com'
/** Sign-in emails rendered with sample data so the admin sees every message as a client would. */
const AUTH: Record<string, [string, any, any]> = {
  'auth-signup': ['Confirm your email', SignupEmail, { siteName: 'UseWok', siteUrl: URL_, recipient: 'you@example.com', confirmationUrl: URL_ }],
  'auth-magic-link': ['Your login link', MagicLinkEmail, { siteName: 'UseWok', confirmationUrl: URL_, token: '123456' }],
  'auth-delete-code': ['Your account deletion code', MagicLinkEmail, { siteName: 'UseWok', confirmationUrl: URL_, token: '123456', purpose: 'delete-account' }],
  'auth-recovery': ['Reset your password', RecoveryEmail, { siteName: 'UseWok', confirmationUrl: URL_ }],
  'auth-invite': ["You've been invited", InviteEmail, { siteName: 'UseWok', siteUrl: URL_, confirmationUrl: URL_ }],
  'auth-email-change': ['Confirm your new email', EmailChangeEmail, { siteName: 'UseWok', oldEmail: 'old@example.com', email: 'old@example.com', newEmail: 'new@example.com', confirmationUrl: URL_ }],
  'auth-reauthentication': ['Your verification code', ReauthenticationEmail, { token: '123456' }],
}

/** Admin-only: sends one sample of every UseWok email to the signed-in admin's own address. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers })
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (!token) return json({ error: 'Sign in to continue.' }, 401)
  const { data: u } = await db.auth.getUser(token)
  if (!u?.user?.email) return json({ error: 'Your session expired.' }, 401)
  const { data: isAdmin } = await db.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
  if (!isAdmin) return json({ error: 'Administrator access required.' }, 403)
  const to = u.user.email, stamp = Date.now(), results: Array<{ name: string; ok: boolean }> = []
  for (const [name, entry] of Object.entries(TEMPLATES)) {
    if (!entry.previewData) { results.push({ name, ok: false }); continue }
    try { await sendTemplateEmail(name, to, { templateData: entry.previewData, idempotencyKey: `sample-${name}-${u.user.id}-${stamp}` }); results.push({ name, ok: true }) }
    catch (e) { console.error(name, e instanceof Error ? e.message : e); results.push({ name, ok: false }) }
  }
  // Sign-in emails go through the same sender as samples; they never sign anyone in.
  for (const [name, [subject, Component, props]] of Object.entries(AUTH)) {
    try {
      TEMPLATES[`__${name}`] = { component: Component, subject: `[Sample] ${subject}` }
      await sendTemplateEmail(`__${name}`, to, { templateData: props, idempotencyKey: `sample-${name}-${u.user.id}-${stamp}` })
      results.push({ name, ok: true })
    } catch (e) { console.error(name, e instanceof Error ? e.message : e); results.push({ name, ok: false }) }
  }
  return json({ to, sent: results.filter((r) => r.ok).length, total: results.length, results })
})

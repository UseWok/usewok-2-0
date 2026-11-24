import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { authenticateCronRequest } from '../_shared/cron-auth.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

// Daily 17:00 Europe/Paris owner reminder: which client needs which work and
// which manual email today. Scheduled at 15:00 and 16:00 UTC; only the run
// matching 17:00 in Paris sends, so winter/summer time both work.

const DAYS = [
  { day: 0, work: 'Confirm the order, scope and promised publications.', mail: 'Mail 1 — Welcome' },
  { day: 1, work: 'Review the product and collect missing information.', mail: 'Mail 2 — Grouped questions' },
  { day: 2, work: 'Use the replies and identify blockers.', mail: 'Essential reply missing', condition: 'missing_reply' },
  { day: 3, work: 'Define the angles and start production.', mail: 'Mail 3 — Production starts' },
  { day: 4, work: 'Write the content and check the facts.' },
  { day: 5, work: 'Publish the long-term SEO article and check its link.', mail: 'Mail 4 — Published article', condition: 'seo' },
  { day: 6, work: 'Publish or submit the first items; record exact statuses.' },
  { day: 7, work: 'Review published, submitted and outstanding items.', mail: 'Mail 5 — Progress update' },
  { day: 8, work: 'Produce and publish the next items.' },
  { day: 9, work: 'Check available links and handle change requests.' },
  { day: 10, work: 'Decide whether a correction or replacement is needed.', mail: 'Result or deadline changed', condition: 'result_changed' },
  { day: 11, work: 'Finish the remaining content and publications.' },
  { day: 12, work: 'Close the ten-day production stage; record actual statuses.', mail: 'Problem to announce', condition: 'problem' },
  { day: 13, work: 'Check live publications: text, product name and links.' },
  { day: 14, work: 'Correct errors within your control.' },
  { day: 15, work: 'Check the last outstanding items.' },
  { day: 16, work: 'Prepare the recap with all available links.' },
  { day: 17, work: 'Final verification if the service is not complete.', mail: 'Closure — all publications verified', condition: 'closure' },
  { day: 21, work: 'Offer a separate subscription only after the closure email.', mail: 'Separate subscription offer', condition: 'offer' },
]

interface Followup {
  enabled: boolean
  current_day: number
  missing_reply: boolean
  result_changed: boolean
  problem: boolean
  all_verified: boolean
  evidence?: { seo_url?: string }
  steps?: { day: number; work_done_at?: string; email_sent_at?: string }[]
}

function emailEligible(step: (typeof DAYS)[number], f: Followup): boolean {
  if (!step.mail || !f.enabled || step.day > f.current_day) return false
  const has = (d: number) => f.steps?.some((s) => s.day === d && s.email_sent_at)
  if (has(step.day)) return false
  switch (step.condition) {
    case 'missing_reply': return f.missing_reply
    case 'result_changed': return f.result_changed
    case 'problem': return f.problem
    case 'seo': return Boolean(f.evidence?.seo_url) && Boolean(f.steps?.some((s) => s.day === 5 && s.work_done_at))
    case 'closure': return f.all_verified
    case 'offer': return Boolean(has(17))
    default: return true
  }
}

function dueSteps(f: Followup) {
  if (!f?.enabled) return []
  return DAYS.filter((s) => s.day <= f.current_day)
    .map((s) => {
      const saved = f.steps?.find((v) => v.day === s.day)
      const offerReady = s.day !== 21 || Boolean(f.steps?.some((v) => v.day === 17 && v.email_sent_at))
      return { ...s, work_due: !saved?.work_done_at && offerReady, email_due: emailEligible(s, f) }
    })
    .filter((s) => s.work_due || s.email_due)
}

function parisHour(): number {
  return Number(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris', hour: 'numeric', hour12: false }))
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const authFailure = authenticateCronRequest(req)
  if (authFailure) return authFailure

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  if (parisHour() !== 17) return json({ sent: false, reason: 'not_17h_paris' })

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

  const { data: setting } = await db.from('admin_settings').select('value').eq('key', 'followup_reminder').maybeSingle()
  const config = (setting?.value || {}) as { enabled?: boolean; email?: string }
  if (config.enabled === false) return json({ sent: false, reason: 'disabled' })
  const recipient = (config.email || '').trim() || 'support@usewok.com'

  const { data: board, error } = await db.rpc('followup_reminder_board')
  if (error) return json({ sent: false, error: error.message }, 500)

  const clients = (board || [])
    .map((r: { order_id: string; company: string; email: string; followup: Followup }) => ({
      company: r.company,
      email: r.email,
      day: r.followup.current_day,
      due: dueSteps(r.followup),
    }))
    .filter((c: { due: unknown[] }) => c.due.length)

  if (!clients.length) return json({ sent: false, reason: 'nothing_due' })

  const date = new Date().toLocaleDateString('en-GB', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' })
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
  const result = await sendTemplateEmail('followup-reminder', recipient, {
    templateData: { clients, date },
    idempotencyKey: `followup-reminder:${today}`,
  })
  return json({ sent: result.sent, clients: clients.length, recipient })
})

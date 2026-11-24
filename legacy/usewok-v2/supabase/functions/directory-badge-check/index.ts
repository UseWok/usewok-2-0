import { createClient } from 'npm:@supabase/supabase-js@2'
import { authenticateCronRequest } from '../_shared/cron-auth.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'
import { badgeHtml, hasValidBadge } from '../_shared/directory-badge.js'
import { safeDirectoryFetch } from '../_shared/directory-fetch.ts'

// Weekly: verify the dofollow badge on every published free listing; email the owner once per week if missing.
Deno.serve(async (req) => {
  const authFailure = authenticateCronRequest(req)
  if (authFailure) return authFailure
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
  const { data: jobs, error } = await db.from('client_directory_jobs')
    .select('id,website_url,company_name,contact_email,listing_id,client_directory_listings(slug,name)')
    .eq('tier', 'free').eq('status', 'published').not('listing_id', 'is', null).limit(200)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  const week = new Date().toISOString().slice(0, 10)
  let checked = 0, alerted = 0
  for (const j of jobs || []) {
    const l = j.client_directory_listings as { slug?: string; name?: string } | null
    if (!l?.slug) continue
    let ok = false
    try { const r = await safeDirectoryFetch(j.website_url); ok = hasValidBadge(new TextDecoder().decode(r.bytes), l.slug) } catch { ok = false }
    checked++
    const patch: Record<string, unknown> = { badge_checked_at: new Date().toISOString(), badge_ok: ok }
    if (!ok && j.contact_email) {
      try {
        const r = await sendTemplateEmail('directory-badge-missing', j.contact_email, {
          templateData: { name: l.name || j.company_name, site: j.website_url, code: badgeHtml(l.slug), listingUrl: `https://usewok.com/directory/${l.slug}` },
          idempotencyKey: `directory-badge-${j.id}-${week}`,
        })
        if (r.sent) { alerted++; patch.badge_alerted_at = new Date().toISOString() }
      } catch (e) { console.error('badge email failed', j.id, e instanceof Error ? e.message : e) }
    }
    await db.from('client_directory_jobs').update(patch).eq('id', j.id)
  }
  return Response.json({ checked, alerted })
})

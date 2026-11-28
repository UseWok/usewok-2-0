import type { ComponentType } from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome.tsx'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
import { template as purchaseBrief } from './purchase-brief.tsx'
import { template as paidInvoice } from './paid-invoice.tsx'
import { template as followupReminder } from './followup-reminder.tsx'
import { template as campaignConfirmation } from './campaign-confirmation.tsx'
import { template as videoReady } from './video-ready.tsx'
import { template as premiumLaunchLive } from './premium-launch-live.tsx'
import { template as datafastSetup } from './datafast-setup.tsx'
import { template as contentAwaitingReview } from './content-awaiting-review.tsx'
import { template as thankYouGift } from './thank-you-gift.tsx'
import { template as campaignReport } from './campaign-report.tsx'
import { template as directoryBadgeMissing } from './directory-badge-missing.tsx'
import { template as directoryListed } from './directory-listed.tsx'
import { template as blogSubscribed } from './blog-subscribed.tsx'
import { template as oneTimePack } from './one-time-pack.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'purchase-brief': purchaseBrief,
  'paid-invoice': paidInvoice,
  'followup-reminder': followupReminder,
  'campaign-confirmation': campaignConfirmation,
  'video-ready': videoReady,
  'premium-launch-live': premiumLaunchLive,
  'one-time-pack': oneTimePack,
  'datafast-setup': datafastSetup,
  'content-awaiting-review': contentAwaitingReview,
  'thank-you-gift': thankYouGift,
  'campaign-report': campaignReport,
  'directory-badge-missing': directoryBadgeMissing,
  'directory-listed': directoryListed,
  'blog-subscribed': blogSubscribed,
  // Add templates here as they are created, e.g.:
  // 'welcome': welcomeTemplate,
}

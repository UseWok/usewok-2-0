import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface LinkItem { platform?: string; url?: string }
interface Props { company?: string; links?: LinkItem[]; workspaceUrl?: string }
const PremiumLaunchLive = ({ company, links = [], workspaceUrl = 'https://usewok.com/app/work' }: Props) => (
  <Shell preview={`Your Premium Launch is live${company ? ` for ${company}` : ''}`}>
    <Title>Your Premium Launch is live</Title>
    <P>Your SaaS{company ? ` (${company})` : ''} is now featured with a <Strong>dofollow link</Strong> on three premium platforms — together they reach <Strong>+20K visitors every month</Strong>, and your spotlight stays live <Strong>for life</Strong>.</P>
    {links.filter((l) => l?.url).map((l) => (
      <P key={l.url}><Strong>{l.platform || 'Platform'}</Strong> — <a href={l.url} style={{ color: '#0a0a0a' }}>{l.url}</a></P>
    ))}
    <CTA href={workspaceUrl}>See them in your workspace</CTA>
    <Note>These listings are permanent. No renewal, no subscription — they keep working for you.</Note>
  </Shell>
)
export const template = {
  component: PremiumLaunchLive,
  subject: 'Your Premium Launch is live · UseWok',
  displayName: 'Premium Launch live',
  previewData: { company: 'Your SaaS', links: [{ platform: 'SaaSLocator', url: 'https://saaslocator.com/example' }, { platform: 'StartupJuicer', url: 'https://startupjuicer.com/example' }, { platform: 'ProductWatch', url: 'https://productwatch.com/example' }] },
} satisfies TemplateEntry

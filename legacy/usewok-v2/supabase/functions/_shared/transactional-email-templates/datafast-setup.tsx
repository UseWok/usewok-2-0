import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface Props { company?: string; plan?: string; workspaceUrl?: string }
const DatafastSetup = ({ company, plan = 'Starter', workspaceUrl = 'https://usewok.com/app/work' }: Props) => (
  <Shell preview={`Your DataFast ${plan} month — setup inside`}>
    <Title>Your DataFast {plan} month is ready</Title>
    <P>Your pack includes <Strong>1 month of DataFast {plan}</Strong> — the analytics tool built by <Strong>Marc Lou</Strong> that shows which channels actually bring you revenue.</P>
    <P>To get started:</P>
    <P>1. Create your account on datafast.io.<br />2. Add your website and follow the tracking snippet instructions.<br />3. Reply to this email for help arranging your included month.</P>
    <CTA href="https://datafast.io">Open DataFast</CTA>
    <CTA href={workspaceUrl}>Open your workspace</CTA>
    <Note>Questions? Reply to this email and we will set it up with you.</Note>
  </Shell>
)
export const template = {
  component: DatafastSetup,
  subject: (d: Record<string, unknown>) => `Your DataFast ${d.plan || 'Starter'} month — setup inside · UseWok`,
  displayName: 'DataFast setup',
  previewData: { company: 'Your SaaS', plan: 'Starter' },
} satisfies TemplateEntry

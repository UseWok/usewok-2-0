import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface Props { count?: number; workspaceUrl?: string }
const ContentAwaitingReview = ({ count = 1, workspaceUrl = 'https://usewok.com/app/work' }: Props) => (
  <Shell preview={`${count} ${count === 1 ? 'piece is' : 'pieces are'} waiting for your review`}>
    <Title>New content is waiting for you</Title>
    <P><Strong>{count} {count === 1 ? 'piece is' : 'pieces are'}</Strong> ready for your review. Read, edit if you like, and approve in one click.</P>
    <CTA href={workspaceUrl}>Review my content</CTA>
    <Note>No time? Anything left without a reply for 7 days is approved automatically, so your campaign keeps moving.</Note>
  </Shell>
)
export const template = {
  component: ContentAwaitingReview,
  subject: (d: Record<string, unknown>) => `${d.count || 1} new ${Number(d.count) === 1 ? 'piece' : 'pieces'} to review · UseWok`,
  displayName: 'Content awaiting review',
  previewData: { count: 4 },
} satisfies TemplateEntry

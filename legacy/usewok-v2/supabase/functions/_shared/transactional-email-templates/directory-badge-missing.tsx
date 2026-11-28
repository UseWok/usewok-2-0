import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface Props { name?: string; site?: string; code?: string; listingUrl?: string }
const DirectoryBadgeMissing = ({ name = 'your SaaS', site = '', code = '', listingUrl = 'https://usewok.com/directory' }: Props) => (
  <Shell preview="Your UseWok Directory badge is missing">
    <Title>Your directory badge needs attention</Title>
    <P>During our weekly check we could not find the UseWok Directory badge on <Strong>{site || name}</Strong>, or it was changed.</P>
    <P>Free listings stay online with a dofollow backlink as long as the badge is visible on your site. Copy this code into your site footer:</P>
    <pre style={{ background: '#f4f4f5', border: '1px solid #e4e4e7', borderRadius: 8, padding: 12, fontSize: 12, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{code}</pre>
    <P>Prefer no badge? A Fast Listing at $9 is published within 24 hours and needs no badge.</P>
    <CTA href={listingUrl}>View my listing</CTA>
    <Note>We check again every week. No action is needed once the badge is back.</Note>
  </Shell>
)
export const template = {
  component: DirectoryBadgeMissing,
  subject: 'Your UseWok Directory badge is missing',
  displayName: 'Directory badge missing',
  previewData: { name: 'Acme', site: 'acme.com', code: '<a href="https://usewok.com/directory/acme">…</a>' },
} satisfies TemplateEntry

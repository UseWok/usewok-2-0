import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface Props { name?: string; listingUrl?: string; claimUrl?: string; owned?: boolean }
const DirectoryListed = ({ name = 'your SaaS', listingUrl = 'https://usewok.com/directory', claimUrl = 'https://usewok.com/directory/account', owned = false }: Props) => (
  <Shell preview={`${name} is live on the UseWok Directory`}>
    <Title>{name} is live on the UseWok Directory</Title>
    <P>Your listing is published with its dofollow backlinks and can now be found by buyers and AI answers.</P>
    <P>{owned ? <>It is already linked to your account. You can manage it from your Directory account.</> : <>Claim it to manage it from your account. Sign in with <Strong>the email used for your UseWok workspace</Strong>.</>}</P>
    <CTA href={claimUrl}>{owned ? 'Manage my listing' : 'Claim my listing'}</CTA>
    <Note>View your public page: {listingUrl}</Note>
  </Shell>
)
export const template = {
  component: DirectoryListed,
  subject: 'Your SaaS is live on the UseWok Directory',
  displayName: 'Directory listing live',
  previewData: { name: 'Acme', listingUrl: 'https://usewok.com/directory/acme', claimUrl: 'https://usewok.com/directory/account?claim=1', owned: false },
} satisfies TemplateEntry

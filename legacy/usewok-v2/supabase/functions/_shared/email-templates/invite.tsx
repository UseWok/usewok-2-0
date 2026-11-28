/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { CTA, Note, P, Shell, Title } from '../email-ui.tsx'

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
}

export const InviteEmail = ({ confirmationUrl }: InviteEmailProps) => (
  <Shell preview="Your UseWok workspace is ready">
    <Title>Your workspace is ready</Title>
    <P>The UseWok team has set up a private workspace for your campaign. Accept the invitation to choose your password and follow every deliverable in one place.</P>
    <CTA href={confirmationUrl}>Open my workspace</CTA>
    <Note>Not expecting this? You can safely ignore this email — no account is activated until you accept.</Note>
  </Shell>
)

export default InviteEmail

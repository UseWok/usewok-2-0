/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface EmailChangeEmailProps {
  siteName: string
  // oldEmail is the current address; for the new-recipient half of a secure
  // change, `email` equals the recipient, so render oldEmail as the "from".
  oldEmail: string
  email: string
  newEmail: string
  confirmationUrl: string
}

export const EmailChangeEmail = ({ oldEmail, newEmail, confirmationUrl }: EmailChangeEmailProps) => (
  <Shell preview="Confirm the new email address for your UseWok account">
    <Title>Confirm your new email</Title>
    <P>You asked to change your UseWok sign-in email from <Strong>{oldEmail}</Strong> to <Strong>{newEmail}</Strong>.</P>
    <CTA href={confirmationUrl}>Confirm the change</CTA>
    <Note>Didn’t ask for this? Don’t click the button and reply to this email — we’ll help you secure your account.</Note>
  </Shell>
)

export default EmailChangeEmail

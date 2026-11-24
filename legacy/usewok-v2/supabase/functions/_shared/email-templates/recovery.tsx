/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { CTA, Note, P, Shell, Title } from '../email-ui.tsx'

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
}

export const RecoveryEmail = ({ confirmationUrl }: RecoveryEmailProps) => (
  <Shell preview="Choose a new UseWok password">
    <Title>Reset your password</Title>
    <P>We received a request to reset the password of your UseWok account. Choose a new one below — the link expires shortly.</P>
    <CTA href={confirmationUrl}>Choose a new password</CTA>
    <Note>Didn’t ask for this? Ignore this email; your password stays the same.</Note>
  </Shell>
)

export default RecoveryEmail

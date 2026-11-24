/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { CTA, Code, Note, P, Shell, Title } from '../email-ui.tsx'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
  token?: string
  purpose?: string
}

export const MagicLinkEmail = ({ confirmationUrl, token, purpose }: MagicLinkEmailProps) => purpose === 'delete-account' ? (
  <Shell preview={`Your account deletion code: ${token ?? ''}`}>
    <Title>Confirm account deletion</Title>
    <P>Enter this code in UseWok to confirm that you want to delete your account.</P>
    {token ? <Code>{token}</Code> : null}
    <Note>If you didn’t ask to delete your account, ignore this email: nothing changes.</Note>
  </Shell>
) : (
  <Shell preview={token ? `Your UseWok code: ${token}` : 'Your UseWok sign-in link'}>
    <Title>Sign in to UseWok</Title>
    <P>Enter this code in UseWok to sign in. The button opens the code screen.</P>
    {token ? <Code>{token}</Code> : null}
    <CTA href={confirmationUrl}>Enter my code</CTA>
    <Note>If you didn’t try to sign in, you can ignore this email.</Note>
  </Shell>
)

export default MagicLinkEmail

/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { CTA, Code, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
  token?: string
}

export const SignupEmail = ({ recipient, confirmationUrl, token }: SignupEmailProps) => (
  <Shell preview={token ? `Your UseWok code: ${token}` : 'Your UseWok code'}>
    <Title>Sign in to UseWok</Title>
    <P>Welcome to UseWok. Enter this code to confirm <Strong>{recipient}</Strong> and open your workspace.</P>
    {token ? <Code>{token}</Code> : null}
    <CTA href={confirmationUrl}>Enter my code</CTA>
    <Note>If you didn’t create a UseWok account, you can ignore this email.</Note>
  </Shell>
)

export default SignupEmail

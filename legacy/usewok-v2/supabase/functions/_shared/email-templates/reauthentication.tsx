/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Code, Note, P, Shell, Title } from '../email-ui.tsx'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Shell preview={`Your UseWok verification code: ${token}`}>
    <Title>Your verification code</Title>
    <P>Enter this code in UseWok to confirm it’s you.</P>
    <Code>{token}</Code>
    <Note>The code expires shortly. If you didn’t request it, you can ignore this email.</Note>
  </Shell>
)

export default ReauthenticationEmail

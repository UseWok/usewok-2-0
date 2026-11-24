import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Code, Note, P, Shell, Title } from '../email-ui.tsx'

interface Props { company?: string }
/** One-time thank-you after a genuine purchase: $5 off any UseWok product, no minimum, no expiry. */
const Gift = ({ company }: Props) => (
 <Shell preview="A $5 thank-you for your next UseWok purchase">
  <Title>A small thank-you</Title>
  <P>{`Thanks for trusting UseWok${company ? ` with ${company}` : ''}. Here is $5 off anything you buy next — any pack or extra, no minimum, no expiry.`}</P>
  <Code>THANKYOU5</Code>
  <P>Enter it at checkout when you pay.</P>
  <CTA href="https://usewok.com/app/billing">See packs and extras</CTA>
  <Note>One code per purchase. It works once, whenever you want.</Note>
 </Shell>
)
export const template = { component: Gift, subject: 'Your $5 thank-you · UseWok', displayName: 'Thank-you gift ($5)', previewData: { company: 'Your SaaS' } } satisfies TemplateEntry

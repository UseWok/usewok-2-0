import * as React from 'npm:react@18.3.1'
import { Link, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Title } from '../email-ui.tsx'

interface Props { number?: string; amount?: string; date?: string; invoiceUrl?: string; pdfUrl?: string }

const PaidInvoice = ({ number, amount, date, invoiceUrl, pdfUrl }: Props) => (
  <Shell preview={`Your UseWok invoice${number ? ` ${number}` : ''}`}>
    <Title>Your invoice</Title>
    <P>Here is the invoice you requested{number ? ` (${number})` : ''}. It’s already paid — nothing else to do.</P>
    {amount ? (
      <Section style={{ backgroundColor: '#f7f7f7', borderRadius: '10px', padding: '14px 16px', margin: '0 0 20px' }}>
        <Text style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0a0a0a' }}>{amount}</Text>
        {date ? <Text style={{ margin: '2px 0 0', fontSize: '13px', color: '#6b6b6b' }}>Paid on {date}</Text> : null}
      </Section>
    ) : null}
    {invoiceUrl ? <CTA href={invoiceUrl}>View invoice</CTA> : null}
    {pdfUrl ? <P muted><Link href={pdfUrl} style={{ color: '#0a0a0a', textDecoration: 'underline' }}>Download the PDF</Link></P> : null}
    <Note>This is a copy of an existing paid invoice. No new payment was made.</Note>
  </Shell>
)

export const template = {
  component: PaidInvoice,
  subject: (data: Record<string, unknown>) => `Your UseWok invoice${data.number ? ` ${data.number}` : ''}`,
  displayName: 'Requested paid invoice',
  previewData: { number: 'EXAMPLE-001', amount: '$149.00', date: 'October 22, 2026' },
} satisfies TemplateEntry

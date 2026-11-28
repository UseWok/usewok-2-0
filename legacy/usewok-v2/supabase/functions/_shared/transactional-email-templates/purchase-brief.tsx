import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  subject?: string
  brief?: string
  facts?: string
}

const PurchaseBrief = ({ brief = 'No brief generated.', facts = '' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New UseWok purchase — brief for the AI agents</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ padding: '24px', maxWidth: '640px' }}>
        <Heading style={{ fontSize: '20px', color: '#111111', margin: '0 0 16px' }}>Brief for the AI agents</Heading>
        <Text style={{ fontSize: '14px', color: '#222222', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{brief}</Text>
        {facts ? (
          <Section style={{ borderTop: '1px solid #e5e5e5', marginTop: '20px', paddingTop: '12px' }}>
            <Heading style={{ fontSize: '15px', color: '#111111', margin: '0 0 8px' }}>Raw customer data</Heading>
            <Text style={{ fontSize: '12px', color: '#444444', lineHeight: '1.5', whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>{facts}</Text>
          </Section>
        ) : null}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: PurchaseBrief,
  subject: (d: Record<string, any>) => d.subject || '💸 New UseWok purchase',
  displayName: 'Purchase brief (internal)',
  to: 'support@usewok.com',
  previewData: { subject: '💸🚀 Growth ($89) · acme.com — AI agent brief', brief: 'Company: Acme…', facts: 'email: jane@acme.com' },
} satisfies TemplateEntry

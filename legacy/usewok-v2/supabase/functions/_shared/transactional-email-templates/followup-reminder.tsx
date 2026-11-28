import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface DueStep {
  day: number
  work: string
  mail?: string
  work_due: boolean
  email_due: boolean
}

interface ClientRow {
  company: string
  email: string
  day: number
  due: DueStep[]
}

interface Props {
  clients?: ClientRow[]
  date?: string
}

const FollowupReminder = ({ clients = [], date = '' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Client follow-up — today’s work and emails to send</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ padding: '24px', maxWidth: '640px' }}>
        <Heading style={{ fontSize: '20px', color: '#111111', margin: '0 0 4px' }}>Client follow-up · 17:00</Heading>
        <Text style={{ fontSize: '12px', color: '#777777', margin: '0 0 18px' }}>{date}</Text>
        {clients.map((c) => (
          <Section key={c.company} style={{ borderTop: '1px solid #e5e5e5', paddingTop: '14px', marginTop: '14px' }}>
            <Text style={{ fontSize: '15px', fontWeight: 'bold', color: '#111111', margin: '0 0 2px' }}>
              {c.company} — J{c.day}
            </Text>
            <Text style={{ fontSize: '12px', color: '#777777', margin: '0 0 10px' }}>{c.email}</Text>
            {c.due.map((s) => (
              <Text key={s.day} style={{ fontSize: '13px', color: '#222222', lineHeight: '1.6', margin: '0 0 6px' }}>
                <strong>J{s.day}</strong> · {s.work_due ? s.work : ''}
                {s.email_due ? <span style={{ color: '#b42318' }}> — Email to send: {s.mail}</span> : null}
              </Text>
            ))}
          </Section>
        ))}
        <Text style={{ fontSize: '11px', color: '#999999', marginTop: '24px' }}>
          Open Operations → Customers to mark work done and record sent emails. Emails stay manual: this reminder never sends anything to clients.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: FollowupReminder,
  subject: (d: Record<string, any>) => `Client follow-up — ${d.clients?.length || 0} client${(d.clients?.length || 0) > 1 ? 's' : ''} need you today`,
  displayName: 'Client follow-up reminder (internal)',
  previewData: {
    date: 'Tuesday 21 October',
    clients: [
      { company: 'Acme', email: 'jane@acme.com', day: 5, due: [{ day: 5, work: 'Publish the long-term SEO article and check its link.', mail: 'Mail 4 — Published article', work_due: true, email_due: true }] },
    ],
  },
} satisfies TemplateEntry

/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Column, Container, Head, Heading, Html, Link, Preview, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

// Sent once when a reader subscribes on a hosted client blog. It speaks for the client's brand
// (not UseWok): white page, 32px brand mark in the blog accent, one headline, one line, the latest article.
interface Props { brand?: string; blogUrl?: string; accent?: string; latestTitle?: string; latestUrl?: string; unsubscribeUrl?: string }
const font = 'Geist, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'
const safeAccent = (v?: string) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v) : '#0a0a0a')
const onAccent = (hex: string) => { const n = parseInt(hex.slice(1), 16); const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; return l > 0.6 ? '#0a0a0a' : '#ffffff' }

const BlogSubscribed = ({ brand = 'the blog', blogUrl = 'https://usewok.com', accent, latestTitle, latestUrl, unsubscribeUrl }: Props) => {
  const a = safeAccent(accent), ink = onAccent(a)
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{`You're subscribed to ${brand}`}</Preview>
      <Body style={{ backgroundColor: '#ffffff', fontFamily: font, margin: 0, padding: '40px 12px' }}>
        <Container style={{ maxWidth: '480px', margin: '0 auto' }}>
          <Section style={{ padding: '0 4px 24px' }}>
            <Row>
              <Column style={{ width: '32px', verticalAlign: 'middle' }}>
                <Link href={blogUrl} style={{ textDecoration: 'none' }}>
                  <Text style={{ width: '32px', height: '32px', lineHeight: '32px', margin: 0, borderRadius: '999px', backgroundColor: a, color: ink, fontSize: '15px', fontWeight: 600, textAlign: 'center' }}>{brand.charAt(0).toUpperCase()}</Text>
                </Link>
              </Column>
              <Column style={{ verticalAlign: 'middle', paddingLeft: '10px' }}>
                <Link href={blogUrl} style={{ fontSize: '15px', fontWeight: 600, color: '#0a0a0a', textDecoration: 'none', letterSpacing: '-0.01em' }}>{brand}</Link>
              </Column>
            </Row>
          </Section>
          <Section style={{ border: '1px solid #ececec', borderRadius: '18px', padding: '32px 28px' }}>
            <Heading style={{ fontSize: '24px', lineHeight: '1.25', fontWeight: 600, color: '#0a0a0a', margin: '0 0 10px', letterSpacing: '-0.02em' }}>You're on the list</Heading>
            <Text style={{ fontSize: '15px', lineHeight: '1.6', color: '#525252', margin: '0 0 24px' }}>New {brand} articles will land in your inbox as soon as they are published.</Text>
            {latestUrl ? <>
              <Text style={{ fontSize: '12px', lineHeight: '1.4', color: '#737373', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Latest article</Text>
              <Link href={latestUrl} style={{ display: 'block', fontSize: '16px', lineHeight: '1.45', fontWeight: 600, color: '#0a0a0a', textDecoration: 'none', margin: '0 0 24px' }}>{latestTitle || 'Read the latest article'}</Link>
            </> : null}
            <Button href={latestUrl || blogUrl} style={{ backgroundColor: a, color: ink, fontSize: '14px', fontWeight: 600, borderRadius: '10px', padding: '12px 20px', textDecoration: 'none' }}>{latestUrl ? 'Read it now' : `Visit the ${brand} blog`}</Button>
          </Section>
          <Text style={{ fontSize: '12px', lineHeight: '1.6', color: '#9a9a9a', margin: '20px 4px 0' }}>
            You subscribed on <Link href={blogUrl} style={{ color: '#9a9a9a', textDecoration: 'underline' }}>{blogUrl.replace(/^https?:\/\//, '')}</Link>.
            {unsubscribeUrl ? <> <Link href={unsubscribeUrl} style={{ color: '#737373', textDecoration: 'underline' }}>Unsubscribe</Link></> : null}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: BlogSubscribed,
  subject: (d: Record<string, unknown>) => `You're subscribed to ${String(d.brand || 'the blog')}`,
  displayName: 'Blog subscription welcome',
  previewData: { brand: 'Acme', blogUrl: 'https://acme.usewok.com', accent: '#0a0a0a', latestTitle: 'How to pick a CRM in 2026', latestUrl: 'https://acme.usewok.com/how-to-pick-a-crm', unsubscribeUrl: 'https://acme.usewok.com/unsubscribe?t=example' },
} satisfies TemplateEntry

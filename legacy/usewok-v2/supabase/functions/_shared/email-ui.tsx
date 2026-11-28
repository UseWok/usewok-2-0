/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Column, Container, Head, Heading, Hr, Html, Img, Link, Preview, Row, Section, Text } from 'npm:@react-email/components@0.0.22'

// One visual system for every UseWok email: white page, soft card, deep-black button.
const LOGO = 'https://usewok.com/brand/usewok-mark.png'
const SITE = 'https://usewok.com'
const font = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'

export function Shell({ preview, children, wide = false }: { preview: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: '#ffffff', fontFamily: font, margin: 0, padding: '32px 12px' }}>
        <Container style={{ maxWidth: wide ? '640px' : '520px', margin: '0 auto' }}>
          <Section style={{ padding: '0 4px 20px' }}>
            <Row>
              <Column style={{ width: '28px', verticalAlign: 'middle' }}>
                <Link href={SITE}><Img src={LOGO} width="28" height="28" alt="UseWok" style={{ display: 'block', borderRadius: '7px', border: 0 }} /></Link>
              </Column>
              <Column style={{ verticalAlign: 'middle', paddingLeft: '9px' }}>
                <Link href={SITE} style={{ fontSize: '16px', fontWeight: 700, color: '#0a0a0a', textDecoration: 'none', letterSpacing: '-0.01em' }}>UseWok</Link>
              </Column>
            </Row>
          </Section>
          <Section style={{ border: '1px solid #ececec', borderRadius: '14px', padding: '28px 24px' }}>
            {children}
          </Section>
          <Text style={{ fontSize: '12px', lineHeight: '1.6', color: '#9a9a9a', margin: '20px 4px 0' }}>
            UseWok · <Link href="mailto:support@usewok.com" style={{ color: '#9a9a9a', textDecoration: 'underline' }}>support@usewok.com</Link>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const Title = ({ children }: { children: React.ReactNode }) => (
  <Heading style={{ fontSize: '22px', lineHeight: '1.3', fontWeight: 650, color: '#0a0a0a', margin: '0 0 12px', letterSpacing: '-0.01em' }}>{children}</Heading>
)

export const P = ({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) => (
  <Text style={{ fontSize: '14.5px', lineHeight: '1.6', color: muted ? '#6b6b6b' : '#2b2b2b', margin: '0 0 18px' }}>{children}</Text>
)

export const CTA = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Section style={{ margin: '8px 0 6px' }}>
    <Button href={href} style={{ backgroundColor: '#0a0a0a', color: '#ffffff', fontSize: '14px', fontWeight: 600, borderRadius: '10px', padding: '13px 22px', textDecoration: 'none' }}>{children}</Button>
  </Section>
)

export const Code = ({ children }: { children: React.ReactNode }) => (
  <Text style={{ display: 'inline-block', fontSize: '30px', fontWeight: 700, letterSpacing: '8px', color: '#0a0a0a', backgroundColor: '#f5f5f5', borderRadius: '10px', padding: '12px 18px', margin: '4px 0 20px', fontFamily: 'ui-monospace, Menlo, monospace' }}>{children}</Text>
)

export const Note = ({ children }: { children: React.ReactNode }) => (
  <>
    <Hr style={{ borderColor: '#efefef', margin: '26px 0 16px' }} />
    <Text style={{ fontSize: '12.5px', lineHeight: '1.6', color: '#8a8a8a', margin: 0 }}>{children}</Text>
  </>
)

export const Strong = ({ children }: { children: React.ReactNode }) => <strong style={{ color: '#0a0a0a', fontWeight: 600 }}>{children}</strong>

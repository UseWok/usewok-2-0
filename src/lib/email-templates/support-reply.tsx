import * as React from 'react'
import { Body, Head, Html } from '@react-email/components'
import type { TemplateEntry } from './registry'

// Sent to a customer when a UseWok agent replies: only that reply, never the customer's message or history.
interface Props {
  firstMessage?: string
  agentName?: string
  agentAvatar?: string
  replyText?: string
  stickerUrl?: string
  imageUrls?: string[]
  replies?: { text?: string; images?: string[] }[]
  workspaceUrl?: string
  logoUrl?: string
}

const font = 'Helvetica,Arial,sans-serif'

const SupportReply = ({ agentName = 'UseWok Team', agentAvatar = 'https://usewok.com/logo.png', replyText = '', stickerUrl, imageUrls = [], replies, workspaceUrl = 'https://usewok.com/workspace', logoUrl = 'https://usewok.com/logo.png' }: Props) => (
  <Html lang="en">
    <Head><meta name="viewport" content="width=device-width" /></Head>
    <Body style={{ margin: 0, padding: 0, background: '#ffffff' }}>
      <table role="presentation" cellPadding={0} cellSpacing={0} border={0} align="center" style={{ width: '100%', maxWidth: 570, borderCollapse: 'separate', fontFamily: font }}>
        <tbody>
          <tr>
            <td style={{ padding: 0 }}>
              <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ borderCollapse: 'separate' }}>
                <tbody>
                  {(stickerUrl ? [{ sticker: true } as { text?: string; images?: string[]; sticker?: boolean }] : (replies && replies.length ? replies : [{ text: replyText, images: imageUrls }])).map((r, j) => (
                    <React.Fragment key={j}>
                      {j ? <tr><td colSpan={2} style={{ height: 8, fontSize: 0, lineHeight: 0 }}>&nbsp;</td></tr> : null}
                      <tr>
                        <td style={{ padding: '0 16px 0 0', verticalAlign: 'top', width: 28 }}>
                          {j ? null : <img src={agentAvatar} width={28} height={28} alt={agentName} style={{ display: 'block', width: 28, height: 28, borderRadius: 100 }} />}
                        </td>
                        <td style={{ background: '#F5F5F5', borderRadius: 10, padding: '12px 16px', fontSize: 14, lineHeight: '20px', fontWeight: 400, color: '#222222' }}>
                          {r.sticker && stickerUrl ? (
                            <img src={stickerUrl} width={72} height={72} alt="" style={{ display: 'block', width: 72, height: 72, border: 0 }} />
                          ) : (
                            <>
                              {r.text ? r.text.split('\n').map((l, i) => <p key={i} style={{ margin: i ? '8px 0 0' : 0 }}>{l || '\u00a0'}</p>) : null}
                              {(r.images ?? []).map((u, i) => <img key={i} src={u} alt="" style={{ display: 'block', maxWidth: '100%', height: 'auto', marginTop: r.text || i ? 8 : 0, border: 0 }} />)}
                            </>
                          )}
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          <tr><td style={{ height: 16, fontSize: 0, lineHeight: 0 }}>&nbsp;</td></tr>
          <tr>
            <td style={{ background: '#F5F5F5', borderRadius: 8, padding: 16 }}>
              <p style={{ margin: 0, fontFamily: font, fontSize: 16, lineHeight: '24px', fontWeight: 600, color: '#222222' }}>We're here to help</p>
              <p style={{ margin: '8px 0 0', fontFamily: font, fontSize: 14, lineHeight: '20px', fontWeight: 400, color: '#222222' }}>Reply directly to this email or through <a href={workspaceUrl} style={{ color: '#222222', textDecoration: 'underline' }}>our Messenger</a></p>
            </td>
          </tr>
          <tr><td style={{ height: 16, fontSize: 0, lineHeight: 0 }}>&nbsp;</td></tr>
          <tr>
            <td>
              <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ borderCollapse: 'separate' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: 0, verticalAlign: 'middle' }}>
                      <img src={logoUrl} height={26} alt="UseWok" style={{ display: 'block', height: 26, width: 'auto', border: 0, borderRadius: 6 }} />
                    </td>
                    <td style={{ padding: '0 0 0 8px', verticalAlign: 'middle', fontFamily: font, fontSize: 14, lineHeight: '20px', color: '#222222' }}>UseWok</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </Body>
  </Html>
)

export const template = {
  component: SupportReply,
  subject: (d: Record<string, any>) => `Re: ${String(d['firstMessage'] || 'Your conversation with UseWok').replace(/\s+/g, ' ').trim().slice(0, 120)}`,
  displayName: 'Support reply',
  previewData: { firstMessage: '👋 Hello, I have a question about my pack', agentName: 'Antoine Valton', replyText: 'Hi! Thanks for reaching out — your pack is active, you can start right away.', workspaceUrl: 'https://usewok.com/workspace' },
} satisfies TemplateEntry

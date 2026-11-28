import * as React from 'react'
import emailLogo from '@/assets/usewok-email-logo.png.asset.json'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl?: string
  token?: string
  recipient: string
  logoUrl?: string
}

const bodyFont = 'Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif'
const headingFont = '"Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif'
const muted = '#8A8A8A'
const ink = '#101F08'
const linkColor = '#6D50C8'
const labelStyle: React.CSSProperties = { margin: '0 0 8px', fontFamily: headingFont, fontSize: '11px', lineHeight: 1.5, fontWeight: 600, letterSpacing: '1.2px', textTransform: 'uppercase', color: muted }
const paragraphStyle: React.CSSProperties = { margin: '0 0 14px', fontSize: '15px', lineHeight: 1.6, color: '#525252', overflowWrap: 'anywhere' }
const tableProps = { role: 'presentation' as const, cellPadding: 0, cellSpacing: 0, border: 0, width: '100%' }

// The authentication service supplies the actual six-digit code as a string.
// This component never generates, stores or validates credentials server-side.
// Configure the signup challenge to expire in 600 seconds in the auth service.
export function SignupEmail({ token, recipient, confirmationUrl, logoUrl = `https://usewok.com${emailLogo.url}` }: SignupEmailProps) {
  // Never throw: an auth email must always send. Without a code, fall back to the link.
  const code = typeof token === 'string' ? token.replace(/\s+/g, '') : ''
  const hasCode = /^[0-9]{6,8}$/.test(code)
  recipient = (recipient || '').trim()
  return (
    <html lang="en" dir="ltr">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="x-apple-disable-message-reformatting" />
        <title>UseWok · Your verification code</title>
        <style>{`@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(https://fonts.gstatic.com/s/instrumentsans/v4/pxiTypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr4SRU0rmU.woff2) format('woff2')} @font-face{font-family:'Geist';font-style:normal;font-weight:400 600;font-display:swap;src:url(https://fonts.gstatic.com/s/geist/v4/gyByhwUxId8gMHweElKvOg.woff2) format('woff2')} body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%} table{border-collapse:collapse} img{border:0;outline:none;text-decoration:none}`}</style>
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: '#FFFFFF', fontFamily: bodyFont }}>
        <div style={{ display: 'none', maxHeight: 0, overflow: 'hidden', opacity: 0 }}>Confirm your email address with your UseWok verification code.</div>
        <table {...tableProps} style={{ backgroundColor: '#F5F5F5' }}><tbody><tr><td align="center" style={{ padding: '24px 12px' }}>
          <table {...tableProps} style={{ maxWidth: 600, width: '100%' }}><tbody><tr><td>
            <table {...tableProps} style={{ backgroundColor: '#FFFFFF', borderRadius: 12, overflow: 'hidden' }}><tbody>
              <tr><td className="uw-content" style={{ padding: '24px 28px', borderBottom: '1px solid #E5E5E5' }}>
                <table {...tableProps}><tbody><tr>
                  <td style={{ width: 28, lineHeight: 0 }}><img src={logoUrl} alt="UseWok" width={28} height={28} style={{ display: 'block', borderRadius: 6 }} /></td>
                  <td style={{ paddingLeft: 10, fontFamily: headingFont, fontSize: 16, fontWeight: 600, letterSpacing: '-0.3px', color: ink }}>UseWok</td>
                  <td align="right" style={{ fontSize: 12, color: muted, paddingLeft: 8 }}>Verification</td>
                </tr></tbody></table>
              </td></tr>
              <tr><td className="uw-content" style={{ padding: '36px 28px 32px' }}>
                <p style={labelStyle}>Account verification</p>
                <h1 style={{ margin: '0 0 14px', fontFamily: headingFont, fontSize: 28, lineHeight: 1.2, fontWeight: 600, letterSpacing: '-0.6px', color: ink }}>Your verification code</h1>
                <p style={paragraphStyle}>To confirm your email address or sign in to UseWok, enter the verification code below.</p>
                {hasCode || !confirmationUrl ? (
                <p style={{ margin: '24px 0 18px', padding: '20px 12px', border: '1px solid #E5E5E5', borderRadius: 10, backgroundColor: '#F5F5F5', color: ink, fontFamily: '"SF Mono", Menlo, Consolas, Monaco, "Courier New", monospace', fontSize: 32, lineHeight: 1.5, fontWeight: 600, letterSpacing: '6px', textAlign: 'center' }}>{code}</p>
                ) : (
                  <p style={{ margin: '24px 0 18px', textAlign: 'center' }}><a href={confirmationUrl} style={{ display: 'inline-block', padding: '14px 28px', borderRadius: 10, backgroundColor: '#1502cf', color: '#ffffff', fontWeight: 600, fontSize: 15, textDecoration: 'none' }}>Verify my email</a></p>
                )}
                <p style={paragraphStyle}>This code expires in 10 minutes.</p>
                <table {...tableProps} style={{ marginTop: 24, backgroundColor: '#FAFAFA', border: '1px solid #E5E5E5', borderRadius: 10, borderCollapse: 'separate', borderSpacing: 0 }}><tbody><tr><td style={{ padding: '14px 16px' }}>
                  <p style={labelStyle}>Security</p>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: '#525252' }}>If you didn't request a verification code, ignore this message. Keep your code private.</p>
                </td></tr></tbody></table>
              </td></tr>
            </tbody></table>
            <table {...tableProps}><tbody><tr><td align="center" style={{ padding: '20px 28px', fontSize: 11, lineHeight: 1.6 }}>
              <p style={{ margin: '0 0 6px', color: muted, overflowWrap: 'anywhere' }}>This email was sent to {recipient ? <a href={`mailto:${recipient}`} style={{ color: '#5B9DFF', textDecoration: 'none' }}>{recipient}</a> : 'you'} about your UseWok account.</p>
              <p style={{ margin: 0, color: '#B0B0B0' }}>© {new Date().getUTCFullYear()} UseWok</p>
            </td></tr></tbody></table>
          </td></tr></tbody></table>
        </td></tr></tbody></table>
      </body>
    </html>
  )
}
export default SignupEmail
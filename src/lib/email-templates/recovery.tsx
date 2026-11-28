import * as React from 'react'
import emailLogo from '@/assets/usewok-email-logo.png.asset.json'

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
  recipient: string
  logoUrl?: string
}

const bodyFont = 'Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif'
const headingFont = '"Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif'
const muted = '#8A8A8A'
const ink = '#101F08'
const accent = '#9784F6'
const linkColor = '#6D50C8'
const labelStyle: React.CSSProperties = { margin: '0 0 8px', fontFamily: headingFont, fontSize: '11px', lineHeight: 1.5, fontWeight: 600, letterSpacing: '1.2px', textTransform: 'uppercase', color: muted }
const paragraphStyle: React.CSSProperties = { margin: '0 0 14px', fontSize: '15px', lineHeight: 1.6, color: '#525252', overflowWrap: 'anywhere' }
const tableProps = { role: 'presentation' as const, cellPadding: 0, cellSpacing: 0, border: 0, width: '100%' }

// Pass a fresh provider-generated HTTPS recovery URL and the actual recipient.
// Token expiry and single-use enforcement belong to the authentication service.
export function RecoveryEmail({ confirmationUrl, recipient, logoUrl = `https://usewok.com${emailLogo.url}` }: RecoveryEmailProps) {
  return (
    <html lang="en" dir="ltr">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="x-apple-disable-message-reformatting" />
        <title>UseWok · Reset your password</title>
        <style>{`@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(https://fonts.gstatic.com/s/instrumentsans/v4/pxiTypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr4SRU0rmU.woff2) format('woff2')} @font-face{font-family:'Geist';font-style:normal;font-weight:400 600;font-display:swap;src:url(https://fonts.gstatic.com/s/geist/v4/gyByhwUxId8gMHweElKvOg.woff2) format('woff2')} body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%} table{border-collapse:collapse} table.uw-security-shell{border-collapse:separate!important;border-spacing:0;border-radius:10px;overflow:hidden;border:1px solid #E5E5E5;background-color:#FAFAFA} img{border:0;outline:none;text-decoration:none}`}</style>
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: '#FFFFFF', fontFamily: bodyFont }}>
        <div style={{ display: 'none', maxHeight: 0, overflow: 'hidden', opacity: 0 }}>Set a new password for your UseWok account.</div>
        <table {...tableProps} style={{ backgroundColor: '#F5F5F5' }}><tbody><tr><td align="center" style={{ padding: '24px 12px' }}>
          <table {...tableProps} style={{ maxWidth: 600, width: '100%' }}><tbody><tr><td>
            <table {...tableProps} style={{ backgroundColor: '#FFFFFF', borderRadius: 12, overflow: 'hidden' }}><tbody>
              <tr><td className="uw-content" style={{ padding: '24px 28px', borderBottom: '1px solid #E5E5E5' }}>
                <table {...tableProps}><tbody><tr>
                  <td style={{ width: 28, lineHeight: 0 }}><img src={logoUrl} alt="UseWok" width={28} height={28} style={{ display: 'block', borderRadius: 6 }} /></td>
                  <td style={{ paddingLeft: 10, fontFamily: headingFont, fontSize: 16, fontWeight: 600, letterSpacing: '-0.3px', color: ink }}>UseWok</td>
                  <td align="right" style={{ fontSize: 12, color: muted, paddingLeft: 8 }}>Security</td>
                </tr></tbody></table>
              </td></tr>
              <tr><td className="uw-content" style={{ padding: '36px 28px 32px' }}>
                <p style={labelStyle}>Request received</p>
                <h1 style={{ margin: '0 0 14px', fontFamily: headingFont, fontSize: 28, lineHeight: 1.2, fontWeight: 600, letterSpacing: '-0.6px', color: ink }}>Reset your password</h1>
                <p style={paragraphStyle}>A password reset was requested for your UseWok account. Use the button below to set a new password.</p>
                <table {...tableProps} style={{ margin: '28px 0 18px' }}><tbody><tr><td align="center" style={{ backgroundColor: accent, borderRadius: 10 }}>
                  <a href={confirmationUrl} style={{ display: 'block', boxSizing: 'border-box', width: '100%', padding: '16px 24px', backgroundColor: accent, color: ink, borderRadius: 10, textAlign: 'center', textDecoration: 'none', fontFamily: headingFont, fontSize: 15, fontWeight: 600, lineHeight: '120%', letterSpacing: '-0.2px' }}>Choose a new password →</a>
                </td></tr></tbody></table>
                <p style={{ margin: '4px 0 8px', fontSize: 13, lineHeight: 1.5, color: muted }}>You can also paste this address into your browser:</p>
                <p style={{ margin: '0 0 18px', padding: '12px 14px', border: '1px solid #E5E5E5', borderRadius: 8, backgroundColor: '#F5F5F5', fontFamily: '"SF Mono", Menlo, Consolas, Monaco, "Courier New", monospace', fontSize: 12, lineHeight: 1.5, wordBreak: 'break-all' }}><a href={confirmationUrl} style={{ color: linkColor, textDecoration: 'none' }}>{confirmationUrl}</a></p>
                <p style={paragraphStyle}>This link expires in 60 minutes.</p>
                <table {...tableProps} className="uw-security-shell" style={{ marginTop: 24 }}><tbody><tr><td style={{ padding: '14px 16px' }}>
                  <p style={labelStyle}>Security</p>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: '#525252' }}>If this wasn't you, ignore this message. Your current password will not change.</p>
                </td></tr></tbody></table>
              </td></tr>
            </tbody></table>
            <table {...tableProps}><tbody><tr><td align="center" style={{ padding: '20px 28px', fontSize: 11, lineHeight: 1.6 }}>
              <p style={{ margin: '0 0 6px', color: muted, overflowWrap: 'anywhere' }}>This email was sent to <a href={`mailto:${recipient}`} style={{ color: '#5B9DFF', textDecoration: 'none' }}>{recipient}</a> about your UseWok account.</p>
              <p style={{ margin: 0, color: '#B0B0B0' }}>© {new Date().getUTCFullYear()} UseWok</p>
            </td></tr></tbody></table>
          </td></tr></tbody></table>
        </td></tr></tbody></table>
      </body>
    </html>
  )
}
export default RecoveryEmail
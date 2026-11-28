import { beforeEach, describe, expect, it, vi } from 'vitest'

const { capture } = vi.hoisted(() => ({ capture: vi.fn() }))
vi.mock('@lovable.dev/email-js', () => ({
  createAuthEmailHandler: (options: unknown) => {
    capture(options)
    return () => new Response('ok')
  },
}))
vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (options: unknown) => options }))
import { Route } from '@/routes/lovable/email/auth/webhook'

type EmailData = { email: string; token: string; url: string }
type Options = { emails: Record<string, { render: (data: EmailData) => { props: Record<string, unknown> } }> }

describe('auth email credentials supplied by the authentication service', () => {
  beforeEach(() => capture.mockClear())
  function options(): Options {
    const route = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => unknown } } }
    route.server.handlers.POST({ request: new Request('https://usewok.com/lovable/email/auth/webhook', { method: 'POST' }) })
    const config: Options | undefined = capture.mock.calls[0]?.[0]
    if (!config) throw new Error('Missing email configuration')
    return config
  }
  for (const action of ['signup', 'magiclink']) {
    it(`${action} passes the actual six-digit code and actual recipient`, () => {
      const email = options().emails[action]
      if (!email) throw new Error(`Missing action: ${action}`)
      const props = email.render({ email: 'customer@example.test', token: '048219', url: 'https://usewok.com/auth/callback' }).props
      expect(props['token']).toBe('048219')
      expect(props['recipient']).toBe('customer@example.test')
    })
  }
  it('recovery passes the fresh service URL and actual recipient', () => {
    const email = options().emails['recovery']
    if (!email) throw new Error('Missing recovery action')
    const props = email.render({ email: 'customer@example.test', token: '048219', url: 'https://usewok.com/reset-password?recovery=fresh-example' }).props
    expect(props['confirmationUrl']).toBe('https://usewok.com/reset-password?recovery=fresh-example')
    expect(props['recipient']).toBe('customer@example.test')
  })
})
describe('signup email never crashes', async () => {
  const { SignupEmail } = await import('@/lib/email-templates/signup')
  it('renders without a code instead of throwing', () => {
    expect(() => SignupEmail({ siteName: 'UseWok', siteUrl: 'https://usewok.com', recipient: '', token: '', confirmationUrl: 'https://usewok.com/auth/callback' })).not.toThrow()
  })
})

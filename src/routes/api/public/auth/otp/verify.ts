import { createFileRoute } from '@tanstack/react-router';
import { AuthHttpError, normalizeEmail, normalizeToken, verifyEmailCode } from '@/lib/server/auth-otp.server';

export const Route = createFileRoute('/api/public/auth/otp/verify')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json() as { email?: unknown; token?: unknown };
          const email = normalizeEmail(body.email);
          const token = normalizeToken(body.token);
          const result = await verifyEmailCode(email, token);
          return Response.json(result, { headers: { 'cache-control': 'no-store' } });
        } catch (error) {
          const status = error instanceof AuthHttpError ? error.status : 500;
          const message = error instanceof Error ? error.message : 'Unable to verify this code right now.';
          return Response.json({ error: message }, { status });
        }
      },
    },
  },
});

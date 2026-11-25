import { createFileRoute } from '@tanstack/react-router';
import { AuthHttpError, normalizeEmail, requestEmailCode } from '@/lib/server/auth-otp.server';

export const Route = createFileRoute('/api/public/auth/otp/request')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json() as { email?: unknown };
          const email = normalizeEmail(body.email);
          const result = await requestEmailCode(email);
          return Response.json(result);
        } catch (error) {
          const status = error instanceof AuthHttpError ? error.status : 500;
          const message = error instanceof Error ? error.message : 'Unable to send a code right now.';
          const retryAfter = error instanceof AuthHttpError ? error.retryAfter : undefined;
          return Response.json(
            { error: message, ...(retryAfter !== undefined && { retryAfter }) },
            { status, ...(retryAfter !== undefined && { headers: { 'Retry-After': String(retryAfter) } }) },
          );
        }
      },
    },
  },
});

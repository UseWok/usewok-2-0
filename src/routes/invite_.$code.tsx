import { createFileRoute } from "@tanstack/react-router";

// Shared invitation links are /invite/<code>-<lang>-<l|d>; the saved invite page reads ?c=, so forward there.
export const Route = createFileRoute("/invite_/$code")({
  server: {
    handlers: {
      GET: ({ request, params }) => {
        const code = /^[A-Za-z0-9-]{1,40}$/.test(params.code) ? params.code : "";
        return Response.redirect(new URL(code ? `/invite?c=${code}` : "/invite", request.url), 302);
      },
    },
  },
});

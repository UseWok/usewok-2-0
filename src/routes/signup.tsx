import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/signup")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const authSnippet = `<script src="/usewok-signup.js?v=3" defer></script>`;
        return serveStaticPage(request, "/signup.html", { snippet: authSnippet, version: "signup-auth-v2" });
      },
    },
  },
});

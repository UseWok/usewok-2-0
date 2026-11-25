import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/signup")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const config = {
          url: process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"] ?? "",
          key: process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "",
        };
        const serialized = JSON.stringify(config).replace(/</g, "\\u003c");
        const authSnippet = `<script>window.__USEWOK_AUTH__=${serialized};</script><script src="/usewok-signup.js?v=1" defer></script>`;
        return serveStaticPage(request, "/signup.html", { snippet: authSnippet, version: "signup-auth-v1" });
      },
    },
  },
});

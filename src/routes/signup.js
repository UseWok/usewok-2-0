import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/signup")({
  server: {
    handlers: {
      GET: ({ request }) =>
        // The page itself loads the Base44 sign-up script (uw-signup.js).
        serveStaticPage(request, "/signup.html", { version: "signup-auth-v3" }),
    },
  },
});
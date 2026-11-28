import { createFileRoute } from "@tanstack/react-router";
import { accountPage } from "@/lib/account-page.server";
import html from '@/static/onboarding-ready.html?raw';

export const Route = createFileRoute("/onboarding-ready")({
  server: {
    handlers: {
      GET: ({ request }) => accountPage(request, "/onboarding-ready.html", 'onboarding', { html }),
    },
  },
});

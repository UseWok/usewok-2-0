import { createFileRoute } from "@tanstack/react-router";
import { accountPage } from "@/lib/account-page.server";
import html from '@/static/onboarding.html?raw';

export const Route = createFileRoute("/onboarding")({
  server: {
    handlers: {
      GET: ({ request }) => accountPage(request, "/onboarding.html", 'onboarding', { html }),
    },
  },
});

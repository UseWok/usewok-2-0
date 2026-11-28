import { createFileRoute } from "@tanstack/react-router";
import { accountPage } from "@/lib/account-page.server";
import html from '@/static/onboarding-plan.html?raw';

export const Route = createFileRoute("/onboarding-plan")({
  server: {
    handlers: {
      GET: ({ request }) => accountPage(request, "/onboarding-plan.html", 'onboarding', { html }),
    },
  },
});

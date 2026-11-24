import { createFileRoute } from "@tanstack/react-router";
import AuthVisualPreview from "@/v2/AuthVisualPreview";
import { useAfterAuthRedirect } from "@/v2/after-auth";

export const Route = createFileRoute("/forgot-password")({
  // The original screen reads window.location during render.
  ssr: false,
  head: () => ({
    meta: [
      { title: "Forgot password — UseWok" },
      {
        name: "description",
        content:
          "Reset your UseWok password: enter your email and we will send you a link to choose a new one.",
      },
      { property: "og:title", content: "Forgot password — UseWok" },
      {
        property: "og:description",
        content:
          "Reset your UseWok password: enter your email and we will send you a link to choose a new one.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  useAfterAuthRedirect();
  return <AuthVisualPreview />;
}

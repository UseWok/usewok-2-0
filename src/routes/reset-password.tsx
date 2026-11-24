import { createFileRoute } from "@tanstack/react-router";
import AuthVisualPreview from "@/v2/AuthVisualPreview";
import { useAfterAuthRedirect } from "@/v2/after-auth";

export const Route = createFileRoute("/reset-password")({
  // The original screen reads window.location during render.
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reset password — UseWok" },
      {
        name: "description",
        content:
          "Choose a new password for your UseWok account using the secure link we sent you.",
      },
      { property: "og:title", content: "Reset password — UseWok" },
      {
        property: "og:description",
        content:
          "Choose a new password for your UseWok account using the secure link we sent you.",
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

import { createFileRoute } from "@tanstack/react-router";
import AuthVisualPreview from "@/v2/AuthVisualPreview";
import { useAfterAuthRedirect } from "@/v2/after-auth";

export const Route = createFileRoute("/login")({
  // The original screen reads window.location during render.
  ssr: false,
  head: () => ({
    meta: [
      { title: "Log in — UseWok" },
      {
        name: "description",
        content:
          "Log in to your UseWok workspace to keep tracking competitor ads, shops and emails across Meta, Google and TikTok.",
      },
      { property: "og:title", content: "Log in — UseWok" },
      {
        property: "og:description",
        content:
          "Log in to your UseWok workspace to keep tracking competitor ads, shops and emails across Meta, Google and TikTok.",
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

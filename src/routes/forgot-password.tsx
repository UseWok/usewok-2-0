import { createFileRoute } from "@tanstack/react-router";
import AuthVisualPreview from "@/v2/AuthVisualPreview";
import { useAfterAuthRedirect } from "@/v2/after-auth";

export const Route = createFileRoute("/forgot-password")({
  // The original screen reads window.location during render.
  ssr: false,
  component: Page,
});

function Page() {
  useAfterAuthRedirect();
  return <AuthVisualPreview />;
}

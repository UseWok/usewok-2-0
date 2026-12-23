import { createFileRoute } from "@tanstack/react-router";
import AuthVisualPreview from "@/v2/AuthVisualPreview";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Forgot password | UseWok" }] }),
  component: AuthVisualPreview,
});
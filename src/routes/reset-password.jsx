import { createFileRoute } from "@tanstack/react-router";
import AuthVisualPreview from "@/v2/AuthVisualPreview";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Choose a new password | UseWok" }] }),
  component: AuthVisualPreview,
});
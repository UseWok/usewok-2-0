import { createFileRoute } from "@tanstack/react-router";
import GoogleBoard from "@/components/results/GoogleBoard";

export const Route = createFileRoute("/workspace/results/google")({
  head: () => ({ meta: [{ title: "Google · Results · UseWok" }] }),
  component: () => <GoogleBoard />,
});
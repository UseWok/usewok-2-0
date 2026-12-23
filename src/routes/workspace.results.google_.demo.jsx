import { createFileRoute } from "@tanstack/react-router";
import GoogleBoard from "@/components/results/GoogleBoard";

export const Route = createFileRoute("/workspace/results/google_/demo")({
  head: () => ({ meta: [{ title: "Google demo · Results · UseWok" }] }),
  component: () => <GoogleBoard demo />,
});
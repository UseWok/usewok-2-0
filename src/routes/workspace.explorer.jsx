import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/workspace/explorer")({
  head: () => ({ meta: [{ title: "AI Explorer · PixelPort" }] }),
  component: () => <h1 className="sr-only">AI Explorer</h1>,
});
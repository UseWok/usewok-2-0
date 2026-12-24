import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/obsolete/")({
  head: () => ({ meta: [{ title: "Home · PixelPort" }] }),
  component: () => <h1 className="sr-only">Home</h1>,
});
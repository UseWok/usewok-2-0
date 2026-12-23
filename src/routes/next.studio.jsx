import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/next/studio")({
  head: () => ({ meta: [{ title: "Studio · PixelPort" }] }),
  component: () => <h1 className="sr-only">Studio</h1>,
});
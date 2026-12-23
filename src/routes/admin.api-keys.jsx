import { createFileRoute } from "@tanstack/react-router";
import AdminArea from "@/v2/AdminArea";

export const Route = createFileRoute("/admin/api-keys")({
  ssr: false,
  head: () => ({ meta: [{ title: "API keys | UseWok" }, { name: "robots", content: "noindex" }] }),
  component: AdminArea,
});
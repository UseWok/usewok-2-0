import { createFileRoute } from "@tanstack/react-router";
import AdminArea from "@/v2/AdminArea";

export const Route = createFileRoute("/admin/leads")({
  ssr: false,
  head: () => ({ meta: [{ title: "Email leads | UseWok" }, { name: "robots", content: "noindex" }] }),
  component: AdminArea,
});
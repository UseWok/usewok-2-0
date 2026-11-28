import { createFileRoute } from "@tanstack/react-router";
import AdminArea from "@/v2/AdminArea";

export const Route = createFileRoute("/admin/notifications")({
  ssr: false,
  head: () => ({ meta: [{ title: "Administration — UseWok" }, { name: "robots", content: "noindex" }] }),
  component: AdminArea,
});

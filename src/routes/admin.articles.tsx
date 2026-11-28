import { createFileRoute } from "@tanstack/react-router";
import AdminArea from "@/v2/AdminArea";

export const Route = createFileRoute("/admin/articles")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Articles — Administration UseWok" },
    { name: "description", content: "Rédigez, programmez et publiez les articles Blog et Advertise UseWok." },
    { property: "og:title", content: "Articles — Administration UseWok" },
    { property: "og:description", content: "Rédigez, programmez et publiez les articles Blog et Advertise UseWok." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AdminArea,
});

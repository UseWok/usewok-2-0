import { createFileRoute } from "@tanstack/react-router";
import AdminArea from "@/v2/AdminArea";

export const Route = createFileRoute("/admin/support")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Discussions client — Administration UseWok" },
    { name: "description", content: "Gérez les conversations client UseWok, les réponses de l’équipe et les pièces jointes." },
    { property: "og:title", content: "Discussions client — Administration UseWok" },
    { property: "og:description", content: "Gérez les conversations client UseWok, les réponses de l’équipe et les pièces jointes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AdminArea,
});

import { createFileRoute } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";

export const Route = createFileRoute("/api/platform-scripts")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const mod = await import("base44:document");
          const markup = renderToStaticMarkup(mod.Base44Scripts());
          return new Response(markup.slice(0, 2000), { headers: { "content-type": "text/plain" } });
        } catch (error) {
          return new Response("ERR: " + (error && error.message), { status: 500 });
        }
      },
    },
  },
});
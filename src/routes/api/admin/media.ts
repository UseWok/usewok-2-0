import { createFileRoute } from "@tanstack/react-router";
import { adminCaller as supportCaller } from "@/cloud/admin-caller.server";

// Admin upload: a file from the computer (multipart) or a link to import ({ url }). Returns a same-origin /media/ URL.
const noStore = { "cache-control": "private, no-store" };

export const Route = createFileRoute("/api/admin/media")({
  server: {
    handlers: {
      // Images still waiting for their lighter copy; the administration makes them in the browser (src/lib/media-light.js).
      GET: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const m = await import("@/lib/server/site-media.server");
        return Response.json({ missing: await m.missingVariants() }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const m = await import("@/lib/server/site-media.server");
        try {
          const type = request.headers.get("content-type") || "";
          // The lighter WebP copy of an image already stored (name in the header, bytes as the body).
          const variantOf = request.headers.get("x-variant-of");
          if (variantOf) {
            if (type !== "image/webp") return Response.json({ error: "WebP attendu." }, { status: 400, headers: noStore });
            await m.storeVariant(variantOf, await request.arrayBuffer());
            return Response.json({ ok: true }, { headers: noStore });
          }
          if (type.startsWith("multipart/form-data")) {
            const form = await request.formData();
            const file = form.get("file");
            if (!(file instanceof File)) return Response.json({ error: "Aucun fichier." }, { status: 400, headers: noStore });
            return Response.json({ url: await m.storeMedia(await file.arrayBuffer(), file.type.toLowerCase()) }, { headers: noStore });
          }
          const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
          if (!body || typeof body.url !== "string") return Response.json({ error: "Lien manquant." }, { status: 400, headers: noStore });
          return Response.json({ url: await m.importRemote(body.url.trim()) }, { headers: noStore });
        } catch (e) {
          return Response.json({ error: e instanceof Error ? e.message : "Envoi impossible." }, { status: 400, headers: noStore });
        }
      },
    },
  },
});

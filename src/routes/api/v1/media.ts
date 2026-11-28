import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/v1/media")({
  server: {
    handlers: {
      OPTIONS: async () => { const { CORS } = await import("@/lib/server/admin-api.server"); return new Response(null, { status: 204, headers: CORS }); },
      POST: async ({ request }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const m = await import("@/lib/server/site-media.server");
        let res: Response;
        try {
          if ((request.headers.get("content-type") || "").startsWith("multipart/form-data")) {
            const file = (await request.formData()).get("file");
            res = file instanceof File ? api.ok({ url: await m.storeMedia(await file.arrayBuffer(), file.type.toLowerCase()) }) : api.fail(400, "invalid", "Multipart field 'file' is required.");
          } else {
            const text = await request.text();
            const b = (() => { try { return JSON.parse(text); } catch { return null; } })();
            res = typeof b?.url === "string" ? await api.idempotent(request, text, async () => api.ok({ url: await m.importRemote(b.url.trim()) })) : api.fail(400, "invalid", "Send {\"url\":\"https://...\"} or a multipart 'file'.");
          }
        } catch (e) { res = api.fail(400, "media_failed", e instanceof Error ? e.message : "Upload failed."); }
        await api.audit(c, request, res.status);
        return res;
      },
    },
  },
});

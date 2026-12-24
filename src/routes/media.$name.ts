import { createFileRoute } from "@tanstack/react-router";

// Public, same-origin delivery of admin media (blog images, What's new videos). Names are random UUIDs.
export const Route = createFileRoute("/media/$name")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const m = await import("@/lib/server/site-media.server");
        if (!m.MEDIA_NAME.test(params.name)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const bucket = supabaseAdmin.storage.from(m.MEDIA_BUCKET);
        // Images: the lighter WebP copy when there is one and the browser reads WebP, otherwise the original.
        const light = (request.headers.get("accept") || "").includes("image/webp") ? m.variantKey(params.name) : null;
        const copy = light ? (await bucket.download(light)).data : null;
        const original = copy ? null : await bucket.download(params.name);
        const data = copy ?? original?.data;
        if (!data) return new Response("Not found", { status: 404 });
        const base = {
          "content-type": copy ? "image/webp" : data.type || "application/octet-stream",
          "vary": "accept",
          "accept-ranges": "bytes",
          "cache-control": "public, max-age=31536000, immutable",
          "x-content-type-options": "nosniff",
          "x-robots-tag": "noimageindex",
        };
        // Videos need byte ranges (Safari refuses to play without them).
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
        if (range) {
          const size = data.size;
          let start = range[1] ? Number(range[1]) : size - Number(range[2] || 0);
          let end = range[1] && range[2] ? Number(range[2]) : size - 1;
          start = Math.max(0, start); end = Math.min(size - 1, end);
          if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
          return new Response(data.slice(start, end + 1), { status: 206, headers: { ...base, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) } });
        }
        return new Response(data, {
          headers: {
            "content-length": String(data.size),
            ...base,
          },
        });
      },
    },
  },
});

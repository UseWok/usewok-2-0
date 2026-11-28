import { createFileRoute } from "@tanstack/react-router";

// Logo of a delivered directory, looked up by the (unguessable) delivery id so the page never learns the platform's domain.
export const Route = createFileRoute("/api/directory-logo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const id = new URL(request.url).searchParams.get("id") ?? "";
        if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Bad id", { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: d } = await supabaseAdmin.from("workspace_deliverables").select("resource_id").eq("id", id).eq("kind", "directory").maybeSingle();
        const { data: r } = d?.resource_id ? await supabaseAdmin.from("delivery_resources").select("domain").eq("id", d.resource_id).maybeSingle() : { data: null };
        if (!r?.domain) return new Response("Not found", { status: 404 });
        try {
          const res = await fetch(`https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(r.domain)}`, { signal: AbortSignal.timeout(4000) });
          const type = res.headers.get("content-type") ?? "";
          if (res.ok && /^image\//.test(type)) return new Response(await res.arrayBuffer(), { headers: { "content-type": type, "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff" } });
        } catch { /* fall through */ }
        return new Response("Not found", { status: 404 });
      },
    },
  },
});

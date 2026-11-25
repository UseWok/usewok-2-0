import { createFileRoute } from "@tanstack/react-router";

// "Coming soon" gate set in the admin: tells the signed-in caller whether the app is closed to them.
// Admins always pass; the answer depends only on the validated bearer token.
export const Route = createFileRoute("/api/gate")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const headers = { "cache-control": "no-store" };
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: gate } = await supabaseAdmin.from("site_gate").select("coming_soon").eq("id", 1).maybeSingle();
        if (!gate?.coming_soon) return Response.json({ blocked: false }, { headers });
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (token) {
          const { data } = await supabaseAdmin.auth.getUser(token);
          if (data.user) {
            const { data: role } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", data.user.id).eq("role", "admin").maybeSingle();
            if (role) return Response.json({ blocked: false }, { headers });
          }
        }
        return Response.json({ blocked: true }, { headers });
      },
    },
  },
});

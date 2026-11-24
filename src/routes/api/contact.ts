import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.record(z.string().max(40), z.string().max(5000)).refine((d) => Object.keys(d).length <= 20);

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        const email = parsed.success ? (parsed.data["email"] ?? "").trim() : "";
        if (!parsed.success || !z.string().email().max(320).safeParse(email).success)
          return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("site_contact_messages").insert({ email, payload: parsed.data });
        if (error) { console.error(error); return Response.json({ error: "Message not sent." }, { status: 500 }); }
        return Response.json({ ok: true });
      },
    },
  },
});

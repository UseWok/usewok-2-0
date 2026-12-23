import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { readJson } from "@/lib/account.server";
import { DEVICE, unlock } from "@/lib/free-tools-limit.server";

const Body = z.object({ email: z.string().trim().max(200).email(), device: z.string().regex(DEVICE), tool: z.enum(["recommend", "citations"]), searched: z.string().max(300).default("") });

// A visitor leaves an email to get more free checks: the address is saved for the owner (ToolLead).
export const Route = createFileRoute("/api/free-tools/unlock")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const parsed = Body.safeParse(await readJson(request, 2000));
        const headers = { "cache-control": "no-store" };
        if (!parsed.success) return Response.json({ error: "Enter a valid email address." }, { status: 400, headers });
        const r = await unlock(context, request, parsed.data);
        return Response.json(r, { status: r.error ? 400 : 200, headers });
      },
    },
  },
});
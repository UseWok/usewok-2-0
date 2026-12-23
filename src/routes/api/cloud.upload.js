import { createFileRoute } from "@tanstack/react-router";
import { currentUser, unauthorized } from "@/lib/account.server";

// Pictures and videos added from the admin screens. Administrators only.
export const Route = createFileRoute("/api/cloud/upload")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });
        const form = await request.formData().catch(() => null);
        const file = form?.get("file");
        if (!file || typeof file === "string") return Response.json({ error: "A file is required." }, { status: 400 });
        try {
          return Response.json(await context.getBase44().asServiceRole.integrations.Core.UploadPublicFile({ file }), { headers: { "cache-control": "no-store" } });
        } catch (error) {
          const status = Number(error?.status) || 500;
          return Response.json({ error: status >= 500 ? "Upload failed." : error.message }, { status });
        }
      },
    },
  },
});

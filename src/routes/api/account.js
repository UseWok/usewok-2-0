import { createFileRoute } from "@tanstack/react-router";
import { badRequest, cleanName, currentUser, profileFor, readJson, unauthorized, updateProfile } from "@/lib/account.server";
import { endSession } from "@/lib/sessions.server";

const LANGS = new Set(["en", "fr", "es", "pt", "de", "nl", "it", "zh"]);

// The signed-in account's profile: name, photo, username and interface language.
export const Route = createFileRoute("/api/account")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const p = await profileFor(context, user);
        return Response.json(
          { name: p.name || user.full_name || "", email: user.email, avatar: p.avatar || "", username: p.username || "", language: p.language || null, billingEmail: p.billing_email || user.email, billingName: p.billing_name || "", billingDetails: p.billing_details || {}, notifsRead: p.notifs_read || [], theme: p.theme || null, workspaceId: "" },
          { headers: { "cache-control": "no-store" } },
        );
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 150000);
        if (!body) return badRequest();
        const profile = await profileFor(context, user);
        const patch = {};
        if (body.name !== undefined) patch.name = cleanName(body.name);
        if (typeof body.avatar === "string") patch.avatar = body.avatar.length <= 120000 ? body.avatar : "";
        if (body.language !== undefined) {
          if (!LANGS.has(body.language)) return badRequest("Unknown language.");
          patch.language = body.language;
        }
        if (body.billing_email !== undefined) {
          const email = String(body.billing_email).trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) return badRequest("Invalid billing email.");
          patch.billing_email = email;
        }
        if (body.theme !== undefined) {
          if (!["light", "dark", "system"].includes(body.theme)) return badRequest("Unknown theme.");
          patch.theme = body.theme;
        }
        if (body.billing_name !== undefined) patch.billing_name = cleanName(body.billing_name);
        if (body.billing_details && typeof body.billing_details === "object") {
          const b = body.billing_details;
          const s = (v, n) => String(v ?? "").trim().slice(0, n);
          patch.billing_details = {
            line1: s(b.line1, 160), line2: s(b.line2, 160), city: s(b.city, 100), state: s(b.state, 100), postal: s(b.postal, 20),
            country: /^[A-Z]{2}$/.test(String(b.country || "")) ? b.country : "",
            tax_ids: (Array.isArray(b.tax_ids) ? b.tax_ids : []).slice(0, 5)
              .map((t) => ({ country: /^[A-Z]{2}$/.test(String(t?.country || "")) ? t.country : "", value: s(t?.value, 40) }))
              .filter((t) => t.country || t.value),
          };
        }
        if (Array.isArray(body.notifs_read)) {
          patch.notifs_read = [...new Set(body.notifs_read.filter((x) => typeof x === "string" && x.length <= 80))].slice(0, 300);
        }
        if (body.username !== undefined) {
          const username = String(body.username);
          if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) return badRequest("Invalid username.");
          const taken = await context.getBase44().asServiceRole.entities.AccountProfile.filter({ username }, "-created_date", 2);
          if (taken.some((x) => x.user_id !== user.id)) return Response.json({ error: "Username taken." }, { status: 409 });
          patch.username = username;
        }
        if (Object.keys(patch).length) await updateProfile(context, profile.id, patch);
        return Response.json({ ok: true });
      },
      // Sign-out notice from the session script: this device leaves the session list; the token is dropped in the browser.
      DELETE: async ({ request, context }) => {
        const user = await currentUser(context);
        if (user) await endSession(context, user, request);
        return Response.json({ ok: true });
      },
    },
  },
});
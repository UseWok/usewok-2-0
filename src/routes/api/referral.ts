import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { summarizeAffiliateCommissions } from "@/lib/affiliate";

const Code = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const Body = z.object({
  code: Code,
  event: z.enum(["visit", "signup", "plan_view", "checkout"]),
  visitor: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
  lang: z.string().max(10).optional(),
  plan: z.string().max(40).optional(),
});

export const Route = createFileRoute("/api/referral")({
  server: {
    handlers: {
      // Aggregate funnel counts for one invitation code (no personal data).
      GET: async ({ request }) => {
        const code = Code.safeParse(new URL(request.url).searchParams.get("code"));
        if (!code.success) return Response.json({ error: "invalid" }, { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const counts = { visit: 0, signup: 0, plan_view: 0, checkout: 0 };
        for (const ev of Object.keys(counts) as (keyof typeof counts)[]) {
          const { count } = await supabaseAdmin.from("site_referral_events").select("id", { count: "exact", head: true }).eq("code", code.data).eq("event", ev);
          counts[ev] = count ?? 0;
        }
        const { data: orders, error: ordersError } = await supabaseAdmin.from("orders")
          .select("id, status, amount_paid_cents, currency, stripe_checkout_session_id")
          .eq("status", "paid").filter("metadata->>referralCode", "eq", code.data);
        if (ordersError) { console.error(ordersError); return Response.json({ error: "failed" }, { status: 500 }); }
        return Response.json({ ...counts, commissions: summarizeAffiliateCommissions(orders ?? []) }, { headers: { "cache-control": "no-store" } });
      },
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const d = parsed.data;
        const { error } = await supabaseAdmin.from("site_referral_events")
          .upsert({ code: d.code, event: d.event, visitor: d.visitor, lang: d.lang ?? null, plan: d.plan ?? null }, { onConflict: "code,event,visitor", ignoreDuplicates: true });
        if (error) { console.error(error); return Response.json({ error: "failed" }, { status: 500 }); }
        return Response.json({ ok: true });
      },
    },
  },
});

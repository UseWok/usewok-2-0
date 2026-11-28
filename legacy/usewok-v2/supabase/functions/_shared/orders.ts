// Server-only order lifecycle, driven by verified Stripe webhooks.
export async function createPaidOrder(db: any, input: {
  priceId: string | null; env: string; sessionId?: string | null; invoiceId?: string | null;
  paymentIntentId?: string | null; subscriptionId?: string | null; customerId?: string | null;
  email?: string | null; userId?: string | null; amount: number; currency: string;
  parentOrderId?: string | null; periodStart?: number | null; periodEnd?: number | null; metadata?: Record<string, unknown>;
}) {
  if (!input.priceId) return null;
  const { data: product, error: productError } = await db.from("products").select("id, default_duration_days, type").eq("stripe_price_id", input.priceId).maybeSingle();
  if(productError)throw productError;
  if (!product) return null;
  const { data: revision, error: revisionError } = await db.from("product_revisions").select("id, configuration_snapshot")
    .eq("product_id", product.id).eq("active", true).order("revision_number", { ascending: false }).limit(1).maybeSingle();
  if(revisionError)throw revisionError;
  const days = Number(revision?.configuration_snapshot?.duration_days ?? product.default_duration_days) || 7;
  const start = input.periodStart ? new Date(input.periodStart * 1000) : new Date();
  const end = input.periodEnd ? new Date(input.periodEnd * 1000) : new Date(start.getTime() + days * 86400000);

  let organizationId: string | null = null;
  if (input.parentOrderId && input.userId) {
    const { data: parent, error: parentError } = await db.from("orders").select("organization_id").eq("id", input.parentOrderId).eq("customer_id", input.userId).eq("environment", input.env).maybeSingle();
    if(parentError)throw parentError;
    if(!parent)throw new Error('Owned parent workspace required');
    organizationId = parent?.organization_id ?? null;
  } else if (input.userId) {
    const { data: org } = await db.from("organizations").select("id").eq("customer_owner_id", input.userId).order("created_at").limit(1).maybeSingle();
    organizationId = org?.id ?? null;
  }
  const row = {
    organization_id: organizationId, customer_id: input.userId ?? null, product_id: product.id, product_revision_id: revision?.id ?? null,
    status: "paid", fulfillment_status: "pending", environment: input.env, customer_email: input.email ?? null,
    stripe_customer_id: input.customerId ?? null, stripe_checkout_session_id: input.sessionId ?? null,
    stripe_payment_intent_id: input.paymentIntentId ?? null, stripe_subscription_id: input.subscriptionId ?? null,
    stripe_invoice_id: input.invoiceId ?? null, amount_paid_cents: input.amount, currency: input.currency,
    purchased_at: new Date().toISOString(), starts_at: start.toISOString(), ends_at: end.toISOString(),
    parent_order_id: input.parentOrderId ?? null, metadata: input.metadata ?? {},
    subscription_cycle: Boolean(input.subscriptionId),
  };
  const conflict = input.sessionId ? "stripe_checkout_session_id" : "stripe_invoice_id";
  const { data: order, error } = await db.from("orders").upsert(row, { onConflict: conflict, ignoreDuplicates: true }).select("id").maybeSingle();
  if (error) throw error;
  let id = order?.id;
  if (!id) {
    const { data: existing } = await db.from("orders").select("id").eq(conflict, input.sessionId ?? input.invoiceId).maybeSingle();
    id = existing?.id;
  }
  if (id) {
    if (input.userId && !input.parentOrderId) {
      const { data: onboarding, error: onboardingError } = await db.from("onboarding_sessions").select("answers").eq("user_id", input.userId).maybeSingle();
      if (onboardingError) throw onboardingError;
      const data = onboarding?.answers?.campaign_brief;
      if (data && typeof data === "object" && !Array.isArray(data)) {
        const { error: briefError } = await db.from("brand_briefs").upsert({ order_id: id, data }, { onConflict: "order_id", ignoreDuplicates: true });
        if (briefError) throw briefError;
      }
    }
    const generated = await db.rpc("generate_order_items", { _order_id: id });
    if (generated.error) throw generated.error;
    const scheduled = await db.rpc("schedule_items", { _order_id: id });
    if (scheduled.error) throw scheduled.error;
  }
  return id ?? null;
}

// Add-on work items, created only after a verified payment. Idempotent per order + slot.
const ADDON_ITEMS: Record<string, { category: string; type: string; channel?: string; title: string; count: number }[]> = {
  authority_boost: [{ category: "authority", type: "backlink", title: "Authority backlink", count: 3 }],
  youtube_launch: [
    { category: "social", type: "youtube_video", channel: "youtube", title: "YouTube main video", count: 1 },
    { category: "social", type: "youtube_short", channel: "youtube", title: "YouTube Short", count: 3 },
  ],
};
export async function seedAddonDeliverables(db: any, orderId: string, addon: string) {
  const spec = ADDON_ITEMS[addon];
  if (!spec) return 0;
  const { data: o } = await db.from("orders").select("id, customer_id, starts_at, ends_at").eq("id", orderId).maybeSingle();
  if (!o?.customer_id) return 0;
  const start = new Date(o.starts_at ?? Date.now());
  const days = Math.max(1, Math.round((new Date(o.ends_at ?? start.getTime() + 14 * 864e5).getTime() - start.getTime()) / 864e5));
  const flat = spec.flatMap((s) => Array.from({ length: s.count }, (_, i) => ({ ...s, n: i + 1 })));
  const rows = flat.map((s, i) => {
    const day = new Date(start); day.setUTCHours(9, 0, 0, 0);
    day.setUTCDate(day.getUTCDate() + Math.floor(((i + 1) * days) / (flat.length + 1)));
    day.setUTCMinutes(Math.round(((i * 137) % 540)));
    return {
      workspace_id: o.id, order_id: o.id, customer_id: o.customer_id, category: s.category, type: s.type, channel: s.channel ?? null,
      title: s.count > 1 ? `${s.title} ${s.n}` : s.title, status: "planned", planned_at: day.toISOString(),
      customer_visible: true, metadata: { created_by: "system", addon }, idempotency_key: `${addon}:${o.id}:${s.type}:${s.n}`,
    };
  });
  const { data, error } = await db.from("deliverables").upsert(rows, { onConflict: "idempotency_key", ignoreDuplicates: true }).select("id");
  if (error) { console.error("seedAddonDeliverables", error); return 0; }
  return data?.length ?? 0;
}

export async function notifyStaff(db: any, n: { title: string; body?: string; workspace_id?: string; type: string; target_url?: string }) {
  const { data: staff } = await db.from("user_roles").select("user_id").in("role", ["owner", "admin"]);
  const ids = [...new Set((staff ?? []).map((s: any) => s.user_id))];
  if (ids.length) await db.from("notifications").insert(ids.map((user_id) => ({ user_id, ...n })));
}

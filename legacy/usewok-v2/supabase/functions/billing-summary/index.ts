import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.24.2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { invoiceEmailEligible, subscriptionAccess, billingWorkspaceMatches } from "./billing-rules.ts";
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts';

// Cancellation reasons as shown in the Billing dialog, mapped to Stripe's own feedback codes.
const CANCEL_REASONS = ["Too expensive", "Switching to another product", "Missing a feature", "Not using it enough", "Something else"] as const;
const FEEDBACK: Record<string, string> = { "Too expensive": "too_expensive", "Switching to another product": "switched_service", "Missing a feature": "missing_features", "Not using it enough": "unused", "Something else": "other" };
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const Body = z.object({ environment: z.enum(["sandbox", "live"]), workspaceId:z.string().uuid().optional(), action: z.enum(["summary", "portal", "payment_method", "cancel_subscription", "cancel_with_reason", "email_invoice", "switch_plan"]).optional(), plan: z.enum(["usewok_monthly_49", "usewok_monthly_89", "usewok_monthly_169"]).optional(), reason: z.enum(CANCEL_REASONS).optional(), why: z.string().max(1000).optional(), invoiceId: z.string().regex(/^in_[a-zA-Z0-9]+$/).optional(), subscriptionId: z.string().regex(/^sub_[a-zA-Z0-9]+$/).optional(), returnUrl: z.string().url().max(500).optional() });
const ORIGINS = /^https:\/\/((www\.)?usewok\.com|[\w-]+\.lovable\.app)(\/|$)|^http:\/\/localhost(:\d+)?(\/|$)/;
const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Returns only Stripe-safe billing metadata (card brand + last 4 at most), never card numbers.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return json({ error: "Unauthorized" }, 401);
    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Invalid request" }, 400);

    const { data: orders, error: orderError } = await supabase.from("orders")
      .select("id,parent_order_id,stripe_customer_id,customer_email,metadata").eq("customer_id", user.id).eq("environment", parsed.data.environment)
      .not("stripe_customer_id", "is", null).order("created_at", { ascending: true }).limit(100);
    if (orderError) throw orderError;
    const owned = (orders || []).filter((o) => !o.metadata?.simulation && billingWorkspaceMatches(o,parsed.data.workspaceId));
    const customerIds = [...new Set(owned.map((o) => o.stripe_customer_id).filter(Boolean))] as string[];
    if (!customerIds.length) return parsed.data.action && parsed.data.action !== "summary"
      ? json({ error: "No Stripe billing account is linked to this workspace." }, 400)
      : json({ card: null, invoices: [], subscriptions: [], portal: false });
    const email = owned[0]?.customer_email || user.email;
    const stripe = createStripeClient(parsed.data.environment);
    if (parsed.data.action === "email_invoice") {
      if (!parsed.data.invoiceId || !email) return json({ error: "Choose a paid invoice with a billing email." }, 400);
      const invoice = await stripe.invoices.retrieve(parsed.data.invoiceId);
      const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
      if (!customerId || !customerIds.includes(customerId) || !invoiceEmailEligible(invoice, customerId)) return json({ error: "This paid invoice does not belong to your billing account." }, 403);
      if (!invoice.livemode) return json({ error: "Stripe does not send invoice emails in test mode. You can open or download this test invoice." }, 409);
      const recipient=owned.find((o)=>o.stripe_customer_id===customerId)?.customer_email||email;
      if(!invoice.hosted_invoice_url&&!invoice.invoice_pdf)return json({error:'The original invoice is not ready yet. Try again shortly.'},409);
      const result=await sendTemplateEmail('paid-invoice',recipient,{
        templateData:{number:invoice.number,amount:new Intl.NumberFormat('en-US',{style:'currency',currency:invoice.currency.toUpperCase()}).format(invoice.total/100),date:new Date(invoice.created*1000).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),invoiceUrl:invoice.hosted_invoice_url,pdfUrl:invoice.invoice_pdf},
        idempotencyKey:`paid-invoice-${user.id}-${invoice.id}-${Math.floor(Date.now()/60000)}`,replyTo:'support@usewok.com',
      });
      if(!result.sent)return json({error:'Email delivery is unavailable for this address. You can still open or download your invoice here.'},409);
      return json({ requested: true, email:recipient, note: "Your requested invoice email was accepted for sending." });
    }
    // Plan switch on the same subscription: the difference for the rest of the period is invoiced now and the
    // new price applies only once that invoice is paid (pending_if_incomplete); the webhook then moves the workspace.
    if (parsed.data.action === "switch_plan") {
      if (!parsed.data.subscriptionId || !parsed.data.plan) return json({ error: "Choose a plan." }, 400);
      const sub = await stripe.subscriptions.retrieve(parsed.data.subscriptionId);
      const subCustomer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      if (!customerIds.includes(subCustomer)) return json({ error: "This subscription does not belong to your workspace." }, 403);
      if (!["active", "trialing"].includes(sub.status)) return json({ error: "This plan is not active. Choose a plan again from this page." }, 409);
      const item = sub.items.data[0];
      if (item?.price.lookup_key === parsed.data.plan) return json({ switched: true, already: true });
      const prices = await stripe.prices.list({ lookup_keys: [parsed.data.plan], active: true, limit: 1 });
      if (!prices.data.length) return json({ error: "This plan is not available right now." }, 409);
      const updated = await stripe.subscriptions.update(sub.id, {
        items: [{ id: item.id, price: prices.data[0].id }],
        proration_behavior: "always_invoice",
        payment_behavior: "pending_if_incomplete",
        ...(sub.cancel_at_period_end && { cancel_at_period_end: false }),
        metadata: { ...sub.metadata, priceId: parsed.data.plan },
      } as any, { idempotencyKey: `switch-${sub.id}-${parsed.data.plan}-${Math.floor(Date.now() / 60000)}` });
      if ((updated as any).pending_update) {
        const inv: any = updated.latest_invoice ? await stripe.invoices.retrieve(typeof updated.latest_invoice === "string" ? updated.latest_invoice : updated.latest_invoice.id) : null;
        return json({ switched: false, pending: true, url: inv?.hosted_invoice_url || null });
      }
      return json({ switched: true });
    }
    // Cancel at period end with the required reason; the reason and sentence are stored on the Stripe subscription itself.
    if (parsed.data.action === "cancel_with_reason") {
      const why = (parsed.data.why || "").trim();
      if (!parsed.data.subscriptionId || !parsed.data.reason || why.length < 10) return json({ error: "Pick a reason and write at least 10 characters." }, 400);
      const sub = await stripe.subscriptions.retrieve(parsed.data.subscriptionId);
      const subCustomer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      if (!customerIds.includes(subCustomer) || (parsed.data.workspaceId && sub.metadata.parentOrderId && !owned.some((o)=>o.id===sub.metadata.parentOrderId || o.parent_order_id===sub.metadata.parentOrderId))) return json({ error: "This subscription does not belong to your workspace." }, 403);
      if (sub.status === "canceled" || sub.cancel_at_period_end) return json({ id: sub.id, cancel_at_period_end: true, already: true });
      const updated = await stripe.subscriptions.update(sub.id, {
        cancel_at_period_end: true,
        cancellation_details: { feedback: FEEDBACK[parsed.data.reason] as any, comment: why },
        metadata: { ...sub.metadata, cancel_reason: parsed.data.reason, cancel_why: why.slice(0, 500), cancel_requested_by: user.id },
      });
      const end = updated.items.data[0]?.current_period_end ?? (updated as any).current_period_end;
      return json({ id: updated.id, cancel_at_period_end: updated.cancel_at_period_end, current_period_end: end || null });
    }
    if (["portal", "payment_method", "cancel_subscription"].includes(parsed.data.action || "")) {
      const back = parsed.data.returnUrl && ORIGINS.test(parsed.data.returnUrl) ? parsed.data.returnUrl : "https://usewok.com/app/settings";
      let customerId = customerIds[customerIds.length - 1];
      let flow: any;
      if (parsed.data.action === "cancel_subscription") {
        if (!parsed.data.subscriptionId) return json({ error: "Choose a subscription to manage." }, 400);
        const sub = await stripe.subscriptions.retrieve(parsed.data.subscriptionId);
        const subCustomer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
        if (!customerIds.includes(subCustomer) || (parsed.data.workspaceId && sub.metadata.parentOrderId && !owned.some((o)=>o.id===sub.metadata.parentOrderId || o.parent_order_id===sub.metadata.parentOrderId))) return json({ error: "This subscription does not belong to your workspace." }, 403);
        customerId = subCustomer;
        flow = { type: "subscription_cancel", subscription_cancel: { subscription: sub.id }, after_completion: { type: "redirect", redirect: { return_url: back } } };
      } else if(parsed.data.subscriptionId) {
        const sub=await stripe.subscriptions.retrieve(parsed.data.subscriptionId);
        const subCustomer=typeof sub.customer==='string'?sub.customer:sub.customer.id;
        if(!customerIds.includes(subCustomer))return json({error:'This subscription does not belong to your workspace.'},403);
        customerId=subCustomer;
      } else if (parsed.data.action === "payment_method") {
        flow = { type: "payment_method_update", after_completion: { type: "redirect", redirect: { return_url: back } } };
      }
      const portal = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: back, ...(flow && { flow_data: flow }) });
      return json({ url: portal.url });
    }
    const customerId = customerIds[customerIds.length - 1];
    const customer = await stripe.customers.retrieve(customerId, { expand: ["invoice_settings.default_payment_method"] });
    let card = null;
    if (!customer.deleted) {
      const pm = customer.invoice_settings?.default_payment_method;
      if (pm && typeof pm === "object" && pm.card) card = { brand: pm.card.brand, last4: pm.card.last4 };
    }
    const results = await Promise.all(customerIds.map(async (id) => {
      const [invoices, subs] = await Promise.all([stripe.invoices.list({ customer: id, limit: 100 }), stripe.subscriptions.list({ customer: id, status: "all", limit: 100, expand: ["data.items.data.price"] })]);
      return { invoices: invoices.data, subs: subs.data };
    }));
    const invoices = results.flatMap((r) => r.invoices).sort((a, b) => b.created - a.created).slice(0, 100).map((inv) => ({
      id: inv.id, number: inv.number, status: inv.status, amount: inv.total, currency: inv.currency,
      created: inv.created, url: inv.hosted_invoice_url, pdf: inv.invoice_pdf, can_email: inv.status === "paid" && inv.livemode,
    }));
    const subscriptions = results.flatMap((r) => r.subs).filter((sub)=>!parsed.data.workspaceId || !sub.metadata.parentOrderId || owned.some((o)=>o.id===sub.metadata.parentOrderId || o.parent_order_id===sub.metadata.parentOrderId)).map((sub) => {
      const item = sub.items.data[0];
      const end = item?.current_period_end ?? (sub as any).current_period_end;
      return { id: sub.id, status: sub.status, workspace_id:sub.metadata.parentOrderId||null,plan: item?.price.lookup_key || item?.price.metadata?.lovable_external_id || null, current_period_end: end || null, cancel_at_period_end: sub.cancel_at_period_end, active: subscriptionAccess({ status: sub.status, current_period_end: end }, Date.now() / 1000) };
    });
    if (!card) {
      const methods = await stripe.paymentMethods.list({ customer: customerId, type: "card", limit: 1 });
      const fallback = methods.data[0]?.card;
      if (fallback) card = { brand: fallback.brand, last4: fallback.last4 };
    }
    return json({ card, invoices, subscriptions, portal: true, email });
  } catch (error) {
    console.error("billing-summary error", error);
    return json({ error: error instanceof Error ? error.message : "Billing is unavailable right now." }, 400);
  }
});

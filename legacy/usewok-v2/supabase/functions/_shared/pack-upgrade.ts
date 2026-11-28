import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { notifyStaff } from "./orders.ts";

/**
 * Verified pack upgrade: move the existing workspace to the higher pack and add only the new work.
 * Called by the webhook and by upgrade-pack after Stripe confirms the charge; the conditional
 * update on the previous product makes it run once even when both arrive together.
 */
export async function applyPackUpgrade(db: SupabaseClient, object: any, actor: string): Promise<boolean> {
  const target = object.metadata?.upgradeTo;
  if (target !== "allin" && target !== "bundle") return false;
  const orderId = object.metadata?.orderId;
  const userId = object.metadata?.userId;
  if (!orderId || !userId) return true;
  if (object.object === "checkout.session" && object.payment_status === "unpaid") return true;
  const { data: order } = await db.from("orders").select("id,product_id,metadata,amount_paid_cents,products(code)").eq("id", orderId).eq("customer_id", userId).maybeSingle();
  if (!order) throw new Error("Upgrade order ownership mismatch");
  const code = (order as any).products?.code;
  if (code === target || code === "bundle") return true;
  const { data: product } = await db.from("products").select("id,name").eq("code", target).maybeSingle();
  if (!product) throw new Error("Upgrade product missing");
  const { data: revision } = await db.from("product_revisions").select("id").eq("product_id", product.id).eq("active", true).order("revision_number", { ascending: false }).limit(1).maybeSingle();
  const amount = Number(object.amount_total ?? object.amount_received ?? object.amount ?? 0);
  const meta: any = order.metadata && typeof order.metadata === "object" ? order.metadata : {};
  const { data: moved, error } = await db.from("orders").update({
    product_id: product.id, product_revision_id: revision?.id ?? null,
    amount_paid_cents: Number(order.amount_paid_cents ?? 0) + amount,
    metadata: { ...meta, upgrades: [...(Array.isArray(meta.upgrades) ? meta.upgrades : []), { to: target, payment: object.id, at: new Date().toISOString() }] },
  }).eq("id", orderId).eq("product_id", order.product_id).select("id");
  if (error) throw error;
  if (!moved?.length) return true; // another caller already applied it
  const synced = await db.rpc("sync_order_deliverables", { _order_id: orderId });
  if (synced.error) throw synced.error;
  await db.from("audit_logs").insert({ actor_type: actor, action: "pack_upgraded", entity_type: "orders", entity_id: orderId, after_data: { to: target, payment: object.id } });
  await db.from("notifications").insert({ user_id: userId, workspace_id: orderId, type: "pack_upgraded", title: `${product.name} activated`, body: `Your workspace now includes everything in ${product.name}.`, target_url: "/app/work" });
  await notifyStaff(db, { type: "admin_pack_upgraded", title: `Upgrade to ${product.name}`, workspace_id: orderId, target_url: "/admin/customers" });
  return true;
}

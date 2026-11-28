// One purchased-scope model shared by checkout, Payment Links and admin-created clients.
import { seedAddonDeliverables } from "./orders.ts";

export const ADDON_IDS = ["authority", "youtube", "social"] as const;
const SEED: Record<string, string> = { authority: "authority_boost", youtube: "youtube_launch", social: "social_distribution" };

export function featuresFor(addOns: string[], growth = true) {
  return {
    growth,
    authority_boost: addOns.includes("authority"),
    youtube_launch: addOns.includes("youtube"),
    // Growth includes the 18 LinkedIn + X posts; older orders keep their purchased flag.
    social_distribution: growth || addOns.includes("social"),
  };
}

/** Reads purchased items from Stripe line items (Payment Links carry no app metadata). */
export function scopeFromLineItems(lineItems: any[]): { growth: boolean; addOns: string[]; items: any[] } {
  let growth = false;
  const addOns = new Set<string>();
  const items = (lineItems ?? []).map((li: any) => {
    const p = li?.price ?? {};
    const key = String(p.lookup_key || p.metadata?.lovable_external_id || "");
    const product = typeof p.product === "object" ? p.product : null;
    const text = `${li?.description ?? ""} ${product?.name ?? ""} ${product?.metadata?.addon ?? ""} ${key}`.toLowerCase();
    if (key === "growth_once" || /growth/.test(text)) growth = true;
    if (/authority|backlink/.test(text)) addOns.add("authority");
    if (/youtube/.test(text)) addOns.add("youtube");
    if (/social|linkedin/.test(text)) addOns.add("social");
    return { description: li?.description ?? null, quantity: li?.quantity ?? 1, amount_total: li?.amount_total ?? null, price: key || p.id || null };
  });
  if (growth) addOns.add("social"); // social posts are part of Growth
  return { growth, addOns: [...addOns], items };
}

/** Adds purchased extras to an order and seeds their real work items. Idempotent. */
export async function applyAddOns(db: any, orderId: string, addOns: string[]) {
  const wanted = addOns.filter((a) => (ADDON_IDS as readonly string[]).includes(a));
  if (!wanted.length) { await campaignPrepared(db,orderId); return []; }
  const { data: order } = await db.from("orders").select("metadata").eq("id", orderId).maybeSingle();
  const meta = order?.metadata && typeof order.metadata === "object" ? order.metadata : {};
  const current: string[] = Array.isArray(meta.addOns) ? meta.addOns : [];
  const merged = [...new Set([...current, ...wanted])];
  const {error:updateError}=await db.from("orders").update({ metadata: { ...meta, addOns: merged, features: { ...(meta.features ?? {}), ...featuresFor(merged, meta.features?.growth ?? true) } } }).eq("id", orderId);if(updateError)throw updateError;
  for (const a of wanted) await seedAddonDeliverables(db, orderId, SEED[a]);
  const {error:scheduleError}=await db.rpc("schedule_items", { _order_id: orderId });if(scheduleError)throw scheduleError;
  await campaignPrepared(db,orderId);
  return wanted.filter((a) => !current.includes(a));
}

/** Outbound automation starts only after the full purchased scope is seeded. */
async function campaignPrepared(db:any,orderId:string){
 const {error}=await db.from('orders').update({automation_prepared_at:new Date().toISOString()}).eq('id',orderId).is('automation_prepared_at',null);
 if(error)throw error;
}

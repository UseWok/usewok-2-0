// The admin's site settings (plans, promotions, announcements, notifications, "coming soon" switch),
// kept in one AdminDraft record. Only server code reads it, with the service role.
import { initialDraft, validateDraft } from "@/v2/admin-preview/draft-model.mjs";
import { publicConfig } from "@/v2/admin-preview/public-config.mjs";
import { DEFAULT_PLANS } from "@/v2/lib/promo-kinds";

const db = (context) => context.getBase44().asServiceRole.entities.AdminDraft;

export async function readDraft(context) {
  const [row] = await db(context).filter({ key: "site" }, "created_date", 1);
  if (row) return row;
  return db(context).create({ key: "site", payload: initialDraft(DEFAULT_PLANS), revision: 0, coming_soon: false });
}

export function shapeDraft(row) {
  let payload;
  try {
    payload = validateDraft(structuredClone(row.payload));
  } catch {
    payload = initialDraft(DEFAULT_PLANS);
  }
  return { payload, revision: row.revision || 0, coming_soon: !!row.coming_soon };
}

// Saves only when nobody else saved in between (same revision), like the previous storage did.
export async function saveDraft(context, payload, revision) {
  const row = await readDraft(context);
  if ((row.revision || 0) !== revision) return { conflict: true };
  const clean = validateDraft(structuredClone(payload));
  const next = await db(context).update(row.id, { payload: clean, revision: revision + 1 });
  return { revision: next.revision ?? revision + 1 };
}

export async function setComingSoon(context, on) {
  const row = await readDraft(context);
  await db(context).update(row.id, { coming_soon: !!on });
  return !!on;
}

export async function sitePublicConfig(context) {
  return publicConfig(shapeDraft(await readDraft(context)).payload);
}
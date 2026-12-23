import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

/** Emails left on the free tools, latest first (administrators only). */
export const listLeads = createServerFn({ method: "GET" }).middleware([requireUser]).validator(z.object({ cursor: z.string().max(2000).optional(), limit: z.number().int().min(1).max(500).default(50) })).handler(async ({ context, data }) => {
  if (context.user.role !== "admin") throw new Error("Administrator access required.");
  const db = context.getBase44().entities.ToolLead;
  const [page, total] = await Promise.all([db.filter({}, { sort: "-created_date", limit: data.limit, cursor: data.cursor }), db.count({})]);
  return { total, next: page.next_cursor || null, items: page.items.map(({ id, email, tool, searched, country, created_date }) => ({ id, email, tool, searched: searched || "", country: country || "", created_date })) };
});
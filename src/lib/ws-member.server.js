import { membership } from "@/lib/workspace.server";
import { profileFor } from "@/lib/account.server";

/** The website the signed-in user belongs to, and their profile; throws when they are not a member. */
export async function member(context, wsId) {
  const m = await membership(context, context.user, wsId);
  if (!m) throw new Error("Website not found.");
  return { ws: m.workspace, profile: await profileFor(context, context.user) };
}
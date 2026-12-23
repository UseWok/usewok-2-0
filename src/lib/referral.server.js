import { isValidReferralCode } from "@/lib/referral-code";
import { membership } from "@/lib/workspace.server";
import { networkPrints } from "@/lib/sessions.server";

const alphabet = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export function workspaceReferralCode(id) {
  let h = 2166136261;
  for (const char of id) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  h >>>= 0;
  let code = "", sum = 0;
  for (let i = 0; i < 5; i++) {
    const index = h % alphabet.length;
    code += alphabet[index];
    sum += index * (i + 3);
    h = Math.floor(h / alphabet.length);
  }
  return `UW${code}${alphabet[sum % alphabet.length]}`;
}

export async function referralSource(context, code) {
  if (!isValidReferralCode(code)) return null;
  const [workspace] = await context.getBase44().asServiceRole.entities.Workspace.filter({ referral_code: code }, "created_date", 1);
  return workspace || null;
}

// The one answer shown for an active code, a self-referral or a shared network: it never says which.
export const REFERRAL_BUSY = "Please use your current code first.";

// Same account, same network or same browser as the code's owner: the reason, else null.
async function selfReferral(context, user, source, request) {
  if (source.owner_id === user.id || (await membership(context, user, source.id))) return "own_workspace";
  const prints = await networkPrints(request);
  const sessions = context.getBase44().asServiceRole.entities.AccountSession;
  const [ip, device] = await Promise.all([
    prints.ip_hash ? sessions.filter({ user_id: source.owner_id, ip_hash: prints.ip_hash }, "-created_date", 1) : [],
    prints.device_hash ? sessions.filter({ user_id: source.owner_id, device_hash: prints.device_hash }, "-created_date", 1) : [],
  ]);
  if (device.length) return "same_device";
  if (ip.length) return "same_ip";
  return null;
}

// Attaches a referral code to the caller's profile. Every rule is checked here, never only in the browser.
export async function applyReferral(context, user, profile, rawCode, request) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (profile.referral_code === code) return { code };
  if (profile.referral_code && !profile.referral_used) return { error: REFERRAL_BUSY };
  if (profile.referral_used) return { error: "Your referral discount has already been used." };
  const source = await referralSource(context, code);
  if (!source) return { error: "This referral code does not exist." };
  const reason = await selfReferral(context, user, source, request);
  if (reason) {
    await context.getBase44().asServiceRole.entities.ReferralFlag.create({ code, referrer_id: source.owner_id, referee_id: user.id, reason });
    return { error: REFERRAL_BUSY };
  }
  await context.getBase44().asServiceRole.entities.AccountProfile.update(profile.id, { referral_code: code });
  return { code };
}

// The profile row of any account, picked the same way as profileFor (finished first, furthest step, oldest).
export async function profileOfUser(context, userId) {
  const rows = await context.getBase44().asServiceRole.entities.AccountProfile.filter({ user_id: userId }, "created_date", 25);
  return rows.find((row) => row.completed) || rows.reduce((best, row) => (!best || (row.step || 0) > (best.step || 0) ? row : best), null);
}
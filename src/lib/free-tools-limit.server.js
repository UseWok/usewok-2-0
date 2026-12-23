// Who may run a free tool that costs money: one run per browser, a few more once an email is left, then an account.
// Every run is reserved before any money is spent, and given back when it fails.
import { currentUser } from "@/lib/account.server";
import { networkPrints } from "@/lib/sessions.server";

const DEVICE_RUNS = 1, EMAIL_RUNS = 3, MEMBER_DAILY = 5, IP_DAILY = 3, SITE_DAILY = 400;
const LEADS_PER_IP = 5;
const DAY = 864e5;
export const DEVICE = /^[a-z0-9-]{16,64}$/i;
const THROWAWAY = /(^|\.)(mailinator|guerrillamail|10minutemail|temp-?mail|tempmail\w*|yopmail|trashmail|sharklasers|getnada|dispostable|maildrop|throwawaymail|fakeinbox|mintemail|moakt|mohmal|emailondeck|tmpmail|burnermail)\./i;

const store = (context) => context.getBase44().asServiceRole.entities;
const since = (ms) => ({ $gte: new Date(Date.now() - ms).toISOString() });
// a check still "running" after three minutes was cut off: it never costs the visitor their turn
const counted = () => ({ $or: [{ state: "done" }, { state: "running", updated_date: since(18e4) }] });

const leadOf = async (E, device) => (await E.ToolLead.filter({ devices: device }, "-created_date", 1))[0] || null;

/** The rule that applies to this visitor: { limits: [[filter, max]], gate, email, user_id } */
async function ruleFor(context, request, tool, device) {
  const user = await currentUser(context), E = store(context);
  if (user?.role === "admin") return { limits: [], user_id: user.id, email: "", ip_hash: "" };
  const { ip_hash } = await networkPrints(request);
  if (user) return { limits: [[{ user_id: user.id, created_date: since(DAY) }, MEMBER_DAILY]], gate: "plan", user_id: user.id, email: "", ip_hash };
  const lead = await leadOf(E, device);
  if (lead) return { limits: [[{ email: lead.email }, EMAIL_RUNS]], gate: "account", email: lead.email, user_id: "", ip_hash };
  const limits = [[{ device, email: "", tool }, DEVICE_RUNS]];
  if (ip_hash) limits.push([{ ip_hash, email: "", tool, created_date: since(DAY) }, IP_DAILY]);
  return { limits, gate: "email", email: "", user_id: "", ip_hash };
}

/** Reserves one run. Returns { id } or { gate: "email" | "account" | "plan" | "busy" }. */
export async function reserve(context, request, { tool, device, key, input }) {
  const E = store(context), rule = await ruleFor(context, request, tool, device);
  const over = async (extra) => {
    const used = await Promise.all(rule.limits.map(([q]) => E.FreeToolUse.count({ ...q, ...counted() })));
    return used.some((n, i) => n >= rule.limits[i][1] + extra);
  };
  if (await over(0)) return { gate: rule.gate };
  if (rule.limits.length && (await E.FreeToolUse.count({ created_date: since(DAY), ...counted() })) >= SITE_DAILY) return { gate: "busy" };
  const row = await E.FreeToolUse.create({ tool, key, input: input.slice(0, 300), device, ip_hash: rule.ip_hash, email: rule.email, user_id: rule.user_id, state: "running" });
  // two clicks at the same moment: only what fits in the allowance goes on
  if (await over(1)) {
    await E.FreeToolUse.delete(row.id);
    return { gate: rule.gate };
  }
  return { id: row.id };
}

export const settle = (context, id, patch) => store(context).FreeToolUse.update(id, patch);

/** The same request answered during the last day: nothing is spent twice. */
export async function recent(context, tool, key) {
  const [row] = await store(context).FreeToolUse.filter({ tool, key, state: "done", created_date: since(DAY) }, "-created_date", 1);
  return row?.result || null;
}

async function receivesMail(domain) {
  try {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(4000) });
    const j = await r.json();
    if (j.Status === 3) return false;
    // "0 ." is a domain saying it never receives mail
    return j.Status !== 0 || (j.Answer || []).some((a) => a.type === 15 && !/^\d+ \.$/.test(a.data));
  } catch {
    return true; // the lookup itself failed: a real address is never refused for that
  }
}

/** Saves the address and links it to this browser. Returns {} or { error } or { gate }. */
export async function unlock(context, request, { email, device, tool, searched }) {
  const E = store(context), address = email.trim().toLowerCase(), domain = address.split("@")[1] || "";
  if (THROWAWAY.test(`${domain}.`) || !(await receivesMail(domain))) return { error: "This address can't receive email. Please use another one." };
  const now = new Date().toISOString();
  const [known] = await E.ToolLead.filter({ email: address }, "created_date", 1);
  if (known) {
    const devices = [...new Set([...(known.devices || []), device])].slice(-20);
    await E.ToolLead.update(known.id, { devices, last_seen: now });
    const used = await E.FreeToolUse.count({ email: address, ...counted() });
    return used >= EMAIL_RUNS ? { gate: "account" } : {};
  }
  const { ip_hash } = await networkPrints(request);
  if (ip_hash && (await E.ToolLead.count({ ip_hash, created_date: since(DAY) })) >= LEADS_PER_IP) return { gate: "account" };
  await E.ToolLead.create({ email: address, tool, searched, country: request.headers.get("cf-ipcountry") || "", devices: [device], ip_hash, last_seen: now });
  return {};
}
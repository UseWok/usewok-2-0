import { secrets } from "base44:runtime";

// Minimal Stripe REST helper shared by checkout and the webhook.
export async function stripeRequest(endpoint, params = null, method = "GET") {
  const key = secrets.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("STRIPE_SECRET_KEY is missing");
  const headers = { authorization: `Bearer ${key}` };
  let body = null;
  if (method === "POST" && params) {
    headers["content-type"] = "application/x-www-form-urlencoded";
    body = params instanceof URLSearchParams ? params : new URLSearchParams(params);
  }
  const query = method === "GET" && params ? `?${params.toString()}` : "";
  const res = await fetch(`https://api.stripe.com/v1/${endpoint}${query}`, { method, headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || "Stripe request failed");
    err.stripe = data;
    throw err;
  }
  return data;
}

// After the first invoice is paid, renewals are charged to the saved card with no action from the customer.
export async function enableAutoRenewal(subscriptionId) {
  const sub = await stripeRequest(`subscriptions/${subscriptionId}`, null, "GET");
  if (sub.collection_method === "charge_automatically") return sub;
  return stripeRequest(
    `subscriptions/${subscriptionId}`,
    new URLSearchParams({ collection_method: "charge_automatically" }),
    "POST",
  );
}

export function invoiceSubscriptionId(invoice) {
  const s = invoice?.subscription || invoice?.parent?.subscription_details?.subscription;
  return typeof s === "string" ? s : s?.id || null;
}

// Stripe-Signature check (t=..., v1=HMAC-SHA256 of "t.payload"), 5-minute tolerance.
export async function verifyStripeSignature(payload, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")).filter((p) => p.length === 2).map(([k, v]) => [k, v]));
  const signatures = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = Number(parts.t);
  if (!t || !signatures.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return signatures.some((s) => s.length === expected.length && s === expected);
}
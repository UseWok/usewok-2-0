import { supabase } from "@/integrations/supabase/client";

export const RANGES = [
  { id: "28d", label: "Last 28 days", days: 28 },
];

export function rangeToIso(rangeId) {
  const range = RANGES.find((r) => r.id === rangeId) || RANGES[0];
  const to = new Date();
  const from = new Date(to.getTime() - range.days * 86400000);
  return { from: from.toISOString(), to: to.toISOString(), label: range.label };
}

export async function isAdmin(userId) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export async function fetchAdminMetrics(rangeId) {
  const { from, to } = rangeToIso(rangeId);
  const { data, error } = await supabase.functions.invoke("admin-metrics", { body: { from, to } });
  if (error) throw error;
  return data;
}

export async function resolveAdminError(description) {
  const value = String(description || "").trim();
  if (value.length < 20 || value.length > 6000) {
    throw new Error("Describe the error in 20 to 6,000 characters.");
  }
  const { data, error } = await supabase.functions.invoke("admin-resolve-error", {
    body: { description: value },
  });
  if (error) {
    let details = error.message;
    try {
      const payload = await error.context?.json();
      details = payload?.message || payload?.error || details;
    } catch {
      // Keep the SDK message when the response body is not JSON.
    }
    throw new Error(details || "The error assistant is unavailable right now.");
  }
  if (!data?.guidance) throw new Error("The error assistant returned no guidance.");
  return data.guidance;
}

export function formatMoney(cents, currency = "usd") {
  if (cents == null) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: String(currency).toUpperCase(),
      maximumFractionDigits: 0,
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(0)} ${String(currency).toUpperCase()}`;
  }
}

export function formatRate(rate) {
  if (rate == null) return "—";
  return `${(rate * 100).toFixed(1)}%`;
}

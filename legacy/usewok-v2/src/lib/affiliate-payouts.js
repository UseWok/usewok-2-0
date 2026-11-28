// Affiliate payout helpers for the admin Affiliates page: Wise batch CSV and plain payout lines.

const cell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const WISE_BATCH_HEADERS = [
  "name", "recipientEmail", "paymentReference", "receiverType", "amountCurrency", "amount",
  "sourceCurrency", "targetCurrency", "IBAN", "BIC", "addressCountryCode", "addressCity", "addressFirstLine", "addressPostCode",
];

/** One Wise batch line per open payout. Amounts are in US dollars (payouts are owed in USD). */
export function wiseBatchCsv(payouts, month = new Date()) {
  const ref = `UseWok affiliate ${month.toLocaleString("en-US", { month: "short", year: "numeric" })}`;
  const rows = (payouts || []).map((p) => {
    const d = p.detail || {};
    const wise = p.method === "wise";
    return [
      wise ? d.name : d.holder,
      wise ? d.email : "",
      ref,
      "PERSON",
      "USD",
      (Number(p.amount_cents || 0) / 100).toFixed(2),
      "USD",
      wise ? "USD" : (d.currency || "USD"),
      wise ? "" : d.iban,
      wise ? "" : (d.swift || ""),
      wise ? "" : d.address_country,
      wise ? "" : d.city,
      wise ? "" : d.street,
      wise ? "" : (d.postal || ""),
    ].map(cell).join(",");
  });
  return [WISE_BATCH_HEADERS.join(","), ...rows].join("\n");
}

/** How much to keep aside in Stripe: everything owed to affiliates and not sent yet. */
export const reserveCents = (b) => Number(b?.hold_cents || 0) + Number(b?.ready_cents || 0) + Number(b?.open_cents || 0)
  + Number(b?.disputed_cents || 0) + Number(b?.review_cents || 0);

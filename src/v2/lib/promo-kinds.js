// Promotions: five events (the theme: icon and colors) and five discount types (the offer).
export const EVENTS = ["black_friday", "cyber_monday", "summer_sale", "new_year", "spring_sale"];
export const EVENT_META = {
  black_friday: { label: "Black Friday", hint: "Fin novembre, la plus grosse vente de l’année", color: "#ff6a00" },
  cyber_monday: { label: "Cyber Monday", hint: "Le lundi qui suit, 100 % en ligne", color: "#22d3ee" },
  summer_sale: { label: "Summer Sale", hint: "Les soldes d’été, juin à août", color: "#facc15" },
  new_year: { label: "New Year", hint: "Nouvelle année, nouveaux objectifs", color: "#a78bfa" },
  spring_sale: { label: "Spring Sale", hint: "Le renouveau du printemps", color: "#4ade80" },
};

export const KINDS = ["percent_off", "amount_off", "first_payment", "free_months", "extended_trial"];
export const APPLIES = ["yearly", "quarterly", "monthly", "all"];
export const PERCENT_KINDS = ["percent_off", "first_payment"];
// the trial and the first payment don't depend on the billing period
export const NO_PERIOD = ["first_payment", "extended_trial"];

export const KIND_META = {
  percent_off: { label: "Pourcentage de remise", hint: "Ex. -50 % sur l’annuel", unit: "%" },
  amount_off: { label: "Montant fixe", hint: "Ex. 20 € de remise sur un plan", unit: "€" },
  first_payment: { label: "1er paiement remisé", hint: "Ex. -30 % le premier mois", unit: "%" },
  free_months: { label: "Mois offerts", hint: "Ex. 2 mois offerts sur l’annuel", unit: "mois" },
  extended_trial: { label: "Essai prolongé", hint: "Ex. 30 jours d’essai", unit: "jours" },
};

export const APPLY_LABEL = { yearly: "Plans annuels", quarterly: "Plans 3 mois", monthly: "Plans mensuels", all: "Tous les plans" };
const ON = { yearly: "sur les plans annuels", quarterly: "sur les plans 3 mois", monthly: "sur les plans mensuels", all: "sur tous les plans" };

// the offer line as the banner writes it, in parts: [text, highlighted]
export function offerParts({ kind, value, applies_to }) {
  const v = Number(value) || 0;
  const on = ` ${ON[applies_to] || ON.all}`;
  if (kind === "amount_off") return [[`${v} €`, true], [` de remise${on}`]];
  if (kind === "first_payment") return [["-"], [`${v}%`, true], [" sur votre 1er paiement"]];
  if (kind === "free_months") return [[`${v} mois`, true], [` offerts${on}`]];
  if (kind === "extended_trial") return [["Essai gratuit de "], [`${v} jours`, true]];
  return [["Jusqu’à -"], [`${v}%`, true], [on]];
}

export function statusOf(p, now = Date.now()) {
  if (!p.active) return "off";
  if (now >= Date.parse(p.ends_at)) return "ended";
  if (now < Date.parse(p.starts_at)) return "scheduled";
  return "live";
}

export const PLAN_KEYS = ["starter", "pro", "business"];
export const PLAN_LABEL = { starter: "Starter", pro: "Professional", business: "Business" };
export const PERIODS = [["monthly", "Mensuel"], ["quarterly", "3 mois"], ["yearly", "Annuel"]];
// the prices the app ships with, used until the admin saves its own
export const DEFAULT_PLANS = {
  starter: { monthly: 89, quarterly: 225, yearly: 744 },
  pro: { monthly: 169, quarterly: 429, yearly: 1416 },
  business: { monthly: 299, quarterly: 762, yearly: 2508 },
};
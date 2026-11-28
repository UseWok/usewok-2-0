import { supabase } from "@/integrations/supabase/client";

const ANALYSIS_KEY = "usewok.onboarding.analysis.v3";
const inflight = new Map();

/** Protocol, www, path and trailing-slash normalization; the server also reports the final redirected host. */
export function normalizeWebsite(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/)[0]
    .replace(/\.$/, "");
}

function readCache() {
  try { return JSON.parse(window.localStorage.getItem(ANALYSIS_KEY) || "null"); } catch { return null; }
}

/** Starts (or reuses) the questionnaire-only site check. Never touches workspace scan storage. */
export function prepareOnboardingAnalysis(website, brand = "") {
  const domain = normalizeWebsite(website);
  if (!domain) return Promise.resolve(null);
  const cached = readCache();
  if (cached?.domain === domain && cached.result) return Promise.resolve(cached.result);
  if (inflight.has(domain)) return inflight.get(domain);
  try { window.localStorage.removeItem(ANALYSIS_KEY); } catch { /* storage optional */ }
  const run = supabase.functions.invoke("site-signals", { body: { website: domain, brand } })
    .then(({ data, error }) => {
      if (error || !data || data.error) return { domain, reachable: false, failed: true };
      try { window.localStorage.setItem(ANALYSIS_KEY, JSON.stringify({ domain, result: data })); } catch { /* optional */ }
      return data;
    })
    .catch(() => ({ domain, reachable: false, failed: true }))
    .finally(() => inflight.delete(domain));
  inflight.set(domain, run);
  return run;
}

export function readOnboardingAnalysis(website) {
  const cached = readCache();
  return cached?.domain === normalizeWebsite(website) ? cached.result : null;
}

export function clearOnboardingAnalysis() {
  try { window.localStorage.removeItem(ANALYSIS_KEY); } catch { /* optional */ }
}

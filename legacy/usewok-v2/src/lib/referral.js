// Referral capture: a ?via=code on any page is stored, the click is tracked
// once per session, and the code is attributed to the account after sign-in.
import { supabase } from "@/integrations/supabase/client";

const KEY = "usewok.referral.code";
const TRACKED = "usewok.referral.tracked";

export function captureReferralCode(search = window.location.search) {
  try {
    const code = new URLSearchParams(search).get("via");
    if (!code) return null;
    const clean = code.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
    // Referral codes are at least 3 characters; a repeat visit never rewrites storage.
    if (clean.length < 3) return null;
    if (window.localStorage.getItem(KEY) === clean) return clean;
    window.localStorage.setItem(KEY, clean);
    return clean;
  } catch { return null; }
}

export function storedReferralCode() {
  try { return window.localStorage.getItem(KEY); } catch { return null; }
}

/** Records the click once per session; the server de-duplicates by IP per hour. */
export async function trackReferralClick() {
  const code = storedReferralCode();
  if (!code) return;
  try {
    if (window.sessionStorage.getItem(TRACKED) === code) return;
    window.sessionStorage.setItem(TRACKED, code);
  } catch { /* private mode: still track once */ }
  let host = null;
  try { host = document.referrer ? new URL(document.referrer).host : null; } catch { host = null; }
  await supabase.rpc("track_referral_click", { _code: code, _referrer: host, _path: window.location.pathname });
}

/** After sign-in: attach the stored code to this account, then clear it. */
export async function attributeStoredReferral() {
  const code = storedReferralCode();
  if (!code) return;
  const { data, error } = await supabase.rpc("attribute_referral", { _code: code });
  if (!error && data?.ok) {
    try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
  }
}

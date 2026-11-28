import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { queryClientInstance } from "@/lib/query-client";
import { recoverQuestionnaire } from "@/lib/questionnaire-recovery";
import { seedPublication } from "@/lib/onboarding-publication";
import { clearCrispSession } from "@/lib/crisp-session";

// Single source for "where does this account belong": always resolved by the database.
let state = { status: "loading", userId: null, stage: null };
const listeners = new Set();
const emit = (next) => { state = next; listeners.forEach((l) => l(state)); };
let resolutionVersion = 0;

const PRIVATE_KEYS = [/^usewok\.(onboarding|visibility|workspace|plan|brand-link|stayHome)/];
export function clearPrivateBrowserState() {
  try {
    Object.keys(localStorage).filter((k) => PRIVATE_KEYS.some((r) => r.test(k))).forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch { /* storage optional */ }
  try { queryClientInstance.clear(); } catch { /* ignore */ }
}

async function resolve(userId) {
  const version = ++resolutionVersion;
  if (!userId) return emit({ status: "unauthenticated", userId: null, stage: null });
  emit({ status: "loading", userId, stage: null });
  try { await recoverQuestionnaire(supabase, userId, window.localStorage); } catch {
    if (version === resolutionVersion && state.userId === userId) emit({ status: "error", userId, stage: null });
    return;
  }
  if (version !== resolutionVersion || state.userId !== userId) return;
  const { data, error } = await supabase.rpc("resolve_account_stage");
  if (version !== resolutionVersion || state.userId !== userId) return;
  if (error || !data) return emit({ status: "error", userId, stage: null });
  emit({ status: "authenticated", userId, stage: data });
}

let started = false;
function start() {
  if (started) return;
  started = true;
  supabase.auth.onAuthStateChange((event, session) => {
    const id = session?.user?.id ?? null;
    if (event === "SIGNED_OUT" || (state.userId && id !== state.userId)) { clearCrispSession(window); clearPrivateBrowserState(); }
    // Tab refocus re-emits SIGNED_IN for the same user; only a real identity change re-resolves.
    if (id !== state.userId || state.status === "loading") setTimeout(() => resolve(id), 0);
  });
}

export async function refreshAccountStage() {
  start();
  const { data } = await supabase.auth.getSession();
  return resolve(data.session?.user?.id || null);
}

export function useAccountStage() {
  start();
  const [s, setS] = useState(state);
  useEffect(() => { listeners.add(setS); setS(state); return () => listeners.delete(setS); }, []);
  return s;
}

/** Real logout: session, live channels, private cache, then the sign-in page. */
export async function signOut(redirectTo = "/login") {
  try { supabase.removeAllChannels(); } catch { /* ignore */ }
  clearPrivateBrowserState();
  clearCrispSession(window);
  await supabase.auth.signOut({ scope: "local" }).catch(() => null);
  window.location.replace(redirectTo);
}

/** Cloud autosave of questionnaire progress (debounced per account). */
let timer = null;
export function saveOnboarding({ answers, step, phase, immediate = false }) {
  if (state.status !== "authenticated" || !state.userId) {
    if (immediate) return Promise.reject(new Error("Sign in to save your answers."));
    return;
  }
  clearTimeout(timer);
  const userId = state.userId;
  const persist = async () => {
    if (state.status !== "authenticated" || state.userId !== userId) throw new Error("Account changed.");
    const done = phase === "results" || phase === "recommendation";
    const { error } = await supabase.from("onboarding_sessions").upsert({
      user_id: userId, current_step: step, phase: phase || "questions", answers: seedPublication(answers || {}),
      brand_url: answers?.url || null, brand_name: answers?.brandName || null, objective: answers?.priority || answers?.goal || answers?.objective || null,
      channels: Array.isArray(answers?.channels) ? answers.channels.map(String) : [],
      audience: answers?.audience || null, target_market: answers?.market || null,
      ...(done ? { completed_at: new Date().toISOString() } : {}),
    }, { onConflict: "user_id" });
    if (error) throw error;
    window.dispatchEvent(new Event("usewok:onboarding-updated"));
  };
  if (immediate) return persist();
  timer = setTimeout(() => persist().catch(() => null), 400);
}

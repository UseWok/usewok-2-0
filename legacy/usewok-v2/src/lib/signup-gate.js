const COMPLETED_PHASE_KEY = "usewok.onboarding.completed-phase";

function questionnaireDone(storage) {
  try {
    const phase = storage?.getItem(COMPLETED_PHASE_KEY);
    return phase === "results" || phase === "recommendation";
  } catch {
    return false;
  }
}

/** Standard signups must answer the questionnaire first; invitation or checkout intents keep their own path. */
export function signupNeedsQuestionnaire(search, storage = typeof window !== "undefined" ? window.localStorage : null) {
  const next = new URLSearchParams(search || "").get("next") || "/";
  const standard = next === "/" || next === "/app" || next.startsWith("/app?") || next.startsWith("/app/");
  return standard && !questionnaireDone(storage);
}

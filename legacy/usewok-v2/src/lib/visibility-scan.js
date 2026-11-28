
/**
 * Single persistence module for the free local workspace (versioned).
 * Stores only: scan result/sub-scores, domain, timestamps, workspace id,
 * questionnaire completion and last page. Never tokens or secrets.
 */
const SCAN_STATUS = { SCANNING: "scanning", READY: "ready" };
const SCHEMA = 1;
const KEY = "usewok.visibility.scan";
const WS_KEY = "usewok.workspace.v1";
const EVENT = "usewok:scan";
const STAY_HOME = "usewok.stayHome";
const ONBOARDING_ANSWERS_KEY = "usewok.onboarding.answers";
const ONBOARDING_PHASE_KEY = "usewok.onboarding.completed-phase";

function validScan(s) {
  return s && typeof s === "object" && typeof s.domain === "string" && typeof s.status === "string";
}

export function readScan() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!validScan(parsed) || (parsed.schema && parsed.schema !== SCHEMA)) return null;
    if (parsed.status === SCAN_STATUS.READY && typeof parsed.visibilityScore !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeScan(scan) {
  // Never overwrite a valid score for the same domain with an unfinished response.
  const current = readScan();
  if (
    current?.status === SCAN_STATUS.READY &&
    current.domain === scan.domain &&
    scan.status !== SCAN_STATUS.READY
  ) return;
  const next = { ...scan, schema: SCHEMA };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: next }));
}

export function readWorkspace() {
  try {
    const w = JSON.parse(window.localStorage.getItem(WS_KEY) || "null");
    return w && w.schema === SCHEMA && typeof w.id === "string" ? w : null;
  } catch {
    return null;
  }
}

export function updateWorkspace(patch) {
  const prev = readWorkspace() || {
    schema: SCHEMA,
    id: (crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2)),
    createdAt: new Date().toISOString(),
  };
  const next = { ...prev, ...patch, schema: SCHEMA };
  try {
    window.localStorage.setItem(WS_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function markOnboardingComplete() {
  updateWorkspace({ onboardingCompleted: true, completedAt: new Date().toISOString() });
  try {
    navigator.storage?.persist?.().catch(() => {});
  } catch {
    /* unsupported */
  }
}

export function setLastPage(path) {
  if (readWorkspace()) updateWorkspace({ lastPage: path });
}

/** Where a returning visitor should land from "/" — null means show the landing. */
export function resolveReturnRoute() {
  return null;
}

/** Explicit "Back to website": respected for the rest of this browser session. */
export function stayOnHomepage() {
  try {
    window.sessionStorage.setItem(STAY_HOME, "1");
  } catch {
    /* ignore */
  }
}

export function subscribeScan(listener) {
  const handler = (event) => listener(event.detail ?? readScan());
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function normalizeDomain(url) {
  return String(url || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];
}

// The site scan was removed from the product; no network scan runs anywhere.

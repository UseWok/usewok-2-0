import React from "react";

const THEME_KEY = "usewok.workspace.theme";
const COOKIE_KEY = "uw_theme";
const THEMES = new Set(["light", "dark", "system"]);

/** The docs site lives on another subdomain, so the preference travels in one shared cookie
 * holding both the theme and its timestamp ("light.1730000000000"), so duplicates can never mix. */
const PAIR_KEY = "uw_theme_v2";
function cookieDomain() {
  const host = window.location.hostname;
  const parts = host.split(".").filter(Boolean);
  return parts.length > 2 && !/^\d+\.\d+\.\d+\.\d+$/.test(host) ? `;domain=.${parts.slice(-2).join(".")}` : "";
}
function readCookiePair() {
  try {
    let best = null;
    for (const part of document.cookie.split("; ")) {
      const [k, v] = part.split("=");
      if (k !== PAIR_KEY || !v) continue;
      const [theme, at] = decodeURIComponent(v).split(".");
      if (THEMES.has(theme) && (!best || Number(at) > best.at)) best = { theme, at: Number(at) || 0 };
    }
    return best;
  } catch { return null; }
}
function writeCookieTheme(theme) {
  try {
    const domain = cookieDomain();
    const at = Date.now();
    // Remove legacy and host-only copies so a stale value can never shadow the shared one.
    for (const k of [COOKIE_KEY, COOKIE_KEY + "_at", PAIR_KEY]) {
      document.cookie = `${k}=;path=/;max-age=0`;
      if (domain) document.cookie = `${k}=;path=/;max-age=0${domain}`;
    }
    document.cookie = `${PAIR_KEY}=${theme}.${at};path=/;max-age=31536000;SameSite=Lax${domain}`;
    return at;
  } catch { return Date.now(); }
}

export function readTheme(storage = window.localStorage) {
  try {
    // The shared cookie wins so every page and subdomain shows the same theme.
    // The most recent choice wins, whether it was saved on this page or another subdomain.
    const shared = readCookiePair();
    const value = storage.getItem(THEME_KEY);
    const local = THEMES.has(value) ? value : null;
    const localAt = Number(storage.getItem(THEME_KEY + ".at")) || 0;
    if (shared && (!local || shared.at > localAt)) return shared.theme;
    return local || "light";
  } catch { return "light"; }
}

export function resolveTheme(theme, systemDark) {
  return theme === "system" ? (systemDark ? "dark" : "light") : theme;
}

const subscribe = (listener) => {
  window.addEventListener("uw-theme", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("uw-theme", listener);
    window.removeEventListener("storage", listener);
  };
};

/** Only the route-level owner changes the document theme, including loading screens. */
export function useWorkspaceThemeScope(active) {
  React.useLayoutEffect(() => {
    if (!active) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    let frame = 0;
    const apply = () => {
      document.body.classList.add("uw-theme-switching");
      const dark = resolveTheme(readTheme(), mq.matches) === "dark";
      document.body.classList.add("uw-in-workspace");
      document.body.classList.toggle("uw-ws-dark", dark);
      document.documentElement.classList.add("uw-workspace-theme");
      document.documentElement.classList.toggle("uw-workspace-dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => document.body.classList.remove("uw-theme-switching")); });
    };
    apply();
    const unsubscribe = subscribe(apply);
    mq.addEventListener("change", apply);
    return () => {
      unsubscribe();
      mq.removeEventListener("change", apply);
      cancelAnimationFrame(frame);
      document.body.classList.remove("uw-in-workspace", "uw-ws-dark", "uw-theme-switching");
      document.documentElement.classList.remove("uw-workspace-theme", "uw-workspace-dark");
      document.documentElement.style.colorScheme = "";
    };
  }, [active]);
}

/** Single theme preference shared by the workspace and the documentation. */
export function writeTheme(theme, storage = window.localStorage) {
  if (!THEMES.has(theme)) return;
  const at = writeCookieTheme(theme) || Date.now();
  try { storage.setItem(THEME_KEY, theme); storage.setItem(THEME_KEY + ".at", String(at)); } catch { return; }
  window.dispatchEvent(new Event("uw-theme"));
}

/** Menus subscribe only: mounting or closing a drawer never resets the chosen theme. */
export function useWorkspaceTheme() {
  const theme = React.useSyncExternalStore(subscribe, readTheme, () => "light");
  return [theme, writeTheme];
}
/** Pages outside the workspace and docs follow the same preference with a site-wide dark rendering. */
export function useSiteThemeScope(active) {
  React.useLayoutEffect(() => {
    if (!active) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("uw-site-dark", resolveTheme(readTheme(), mq.matches) === "dark");
    apply();
    const unsubscribe = subscribe(apply);
    mq.addEventListener("change", apply);
    return () => { unsubscribe(); mq.removeEventListener("change", apply); document.documentElement.classList.remove("uw-site-dark"); };
  }, [active]);
}

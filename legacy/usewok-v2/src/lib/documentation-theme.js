import React from "react";
import { readTheme, resolveTheme, writeTheme } from "@/lib/workspace-theme";

const THEMES = new Set(["light", "dark", "system"]);
const subscribe = (listener) => {
  window.addEventListener("uw-theme", listener);
  window.addEventListener("storage", listener);
  return () => { window.removeEventListener("uw-theme", listener); window.removeEventListener("storage", listener); };
};

/** Documentation and workspace share one theme preference, kept in localStorage. */
export function useDocumentationTheme() {
  const theme = React.useSyncExternalStore(subscribe, readTheme, () => "light");
  React.useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = resolveTheme(readTheme(), media.matches) === "dark";
      document.body.classList.add("uw-documentation-theme");
      document.body.classList.toggle("uw-documentation-dark", dark);
      document.documentElement.classList.toggle("uw-documentation-dark", dark);
    };
    apply();
    const unsubscribe = subscribe(apply);
    media.addEventListener("change", apply);
    return () => {
      unsubscribe();
      media.removeEventListener("change", apply);
      document.body.classList.remove("uw-documentation-theme", "uw-documentation-dark");
      document.documentElement.classList.remove("uw-documentation-dark");
    };
  }, [theme]);
  return [theme, (value) => { if (THEMES.has(value)) writeTheme(value); }];
}

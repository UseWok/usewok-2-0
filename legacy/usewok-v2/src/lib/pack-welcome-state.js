import { useSyncExternalStore } from "react";
let pending = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("purchase") === "complete";
const listeners = new Set();
export function setPackWelcomePending(value) { pending = value; listeners.forEach(listener => listener()); }
export function usePackWelcomePending() { return useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener); }, () => pending, () => false); }
import { lazy } from 'react';

const RELOAD_KEY = 'usewok:chunk-reload-at';
const RELOAD_WINDOW_MS = 10_000;

export function isChunkLoadError(error) {
  const message = String(error?.message || error || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk .* failed/i.test(message);
}

// After an app update or a dev-server restart, the browser may still ask for an
// old page file. Reload once so it picks up the current files; if it fails
// again right after, surface the error instead of looping.
export function lazyWithReload(importer) {
  return lazy(async () => {
    try {
      const module = await importer();
      try { window.sessionStorage.removeItem(RELOAD_KEY); } catch { /* storage unavailable */ }
      return module;
    } catch (error) {
      if (typeof window !== 'undefined' && isChunkLoadError(error)) {
        let last = 0;
        try { last = Number(window.sessionStorage.getItem(RELOAD_KEY)) || 0; } catch { /* storage unavailable */ }
        if (Date.now() - last > RELOAD_WINDOW_MS) {
          try { window.sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch { /* storage unavailable */ }
          window.location.reload();
          return new Promise(() => {});
        }
      }
      throw error;
    }
  });
}

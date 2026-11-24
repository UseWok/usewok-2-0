export const VIDEO_DISMISSAL_EVENT = "usewok:video-dismissed";
const LEGACY_KEY = "usewok.video.dismissed";
export const videoDismissalKey = (userId) => userId ? `${LEGACY_KEY}.${userId}` : null;

/** A dismissal belongs to an account, not to an editable video URL. */
export function videoIsDismissed(preferences = {}) {
  return preferences.workspace_video_dismissed === true || Boolean(preferences.video_dismissed);
}

export function readVideoDismissal(storage, userId) {
  const key = videoDismissalKey(userId);
  if (!key) return false;
  try {
    if (storage.getItem(key) === "1") return true;
    if (storage.getItem(LEGACY_KEY)) {
      storage.setItem(key, "1");
      storage.removeItem(LEGACY_KEY);
      return true;
    }
  } catch { /* Profile preference remains the durable fallback. */ }
  return false;
}

export function rememberVideoDismissal(storage, userId) {
  const key = videoDismissalKey(userId);
  if (!key) return;
  try { storage.setItem(key, "1"); } catch { /* Profile fallback. */ }
}
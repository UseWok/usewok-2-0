/** Administrative blog rights stay separate from delivery/workspace credentials. */
export function hasBlogScope(key, scope) {
  return Boolean(key?.scopes?.includes(scope) || key?.scopes?.includes(`admin:${scope}`));
}

/** Owner choice: any key granted publication rights publishes directly, without a human checklist. */
export function canPublishDirectly(key, requested = true) {
  return requested !== false && hasBlogScope(key, 'blog:publish');
}

/** Owner choice: any key allowed to write articles edits already-published ones in place
 *  (they stay online at the same URL); no admin or publication permission needed. */
export function canEditLive(key, requested = true) {
  return requested !== false && (hasBlogScope(key, 'blog:write') || hasBlogScope(key, 'blog:publish'));
}

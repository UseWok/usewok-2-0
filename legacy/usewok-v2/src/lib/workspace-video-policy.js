/** Arbitrary embeds cannot access the workspace origin or navigate its parent. */
export function workspaceVideoSandbox(kind) {
  return kind === "youtube" || kind === "vimeo"
    ? "allow-scripts allow-same-origin allow-presentation"
    : "allow-scripts allow-presentation";
}
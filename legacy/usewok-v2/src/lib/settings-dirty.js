/** Settings / General: the save bar shows only while the name differs from its last saved value. */
export const isNameDirty = (name, saved) => String(name || "").trim() !== String(saved || "").trim();

/** In-app navigation leaves the General canvas unless it stays on /app/workspace-settings?section=general. */
export const leavesGeneral = (to) => to.pathname !== "/app/workspace-settings" || new URLSearchParams(to.search || "").get("section") !== "general";

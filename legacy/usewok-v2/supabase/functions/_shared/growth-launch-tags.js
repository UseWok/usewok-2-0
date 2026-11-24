// Growth AI never writes articles/posts in chat: it emits [[launch:article|topic]] / [[launch:post|nets|topic]]
// lines, turned here into creation cards (max 5) and removed from the visible reply.
const NETS = ["linkedin", "x", "mastodon"];
export const MAX_LAUNCHES = 5;
export function parseLaunches(answer) {
  const launches = [];
  const reply = String(answer || "").replace(/`?\[\[launch:(article|post)\|([^\]|]*)(?:\|([^\]]*))?\]\]`?/gi, (_m, kind, a, c) => {
    kind = kind.toLowerCase();
    const withNets = kind === "post" && c !== undefined;
    const nets = withNets ? a.split(",").map((x) => x.trim().toLowerCase()).filter((x) => NETS.includes(x)) : [];
    const topic = String(withNets ? c : a).trim().slice(0, 300);
    if (topic && launches.length < MAX_LAUNCHES) launches.push({ kind, topic, ...(kind === "post" ? { nets: nets.length ? nets : ["linkedin"] } : {}) });
    return "";
  }).replace(/^[ \t]*(?:[-*>]|\d+\.)?[ \t]*$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
  return { reply: reply || (launches.length ? "Here is what I will create:" : String(answer || "")), launches };
}

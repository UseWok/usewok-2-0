// What each kind of step does, word for word from Defense's workflow window (public/tt-df-flow.js).
export const EXPL = {
  observe: "Reads the records of your workspace and notes what changed since its last run.",
  search: "Looks up live sources to check the facts before it decides anything.",
  think: "Weighs what it found and writes down why, so you can follow the reasoning.",
  decide: "Chooses what happens next from what it just read. No one has to step in.",
  action: "Does the work itself and saves the result in your workspace.",
  connector: "Signs in to the channel you connected, with the access you gave it and nothing more.",
  publish: "Puts the content live on the channel and keeps its address.",
  event: "Records a dated event in your workspace, so the rest of the team can pick it up.",
  proof: "Leaves a trace you can open and check yourself.",
};

// the canvas geometry: one column of nodes, the start and end pills around it
export const NODE_W = 380, NODE_H = 68, GAP = 40, PILL_H = 30;

/** Every element of the column with its top, plus the total height. */
export function layout(steps) {
  const items = [{ kind: "start", y: 0, h: PILL_H }];
  let y = PILL_H + GAP;
  steps.forEach((s, i) => { items.push({ kind: "step", s, i, y, h: NODE_H }); y += NODE_H + GAP; });
  items.push({ kind: "end", y, h: PILL_H });
  return { items, height: y + PILL_H };
}
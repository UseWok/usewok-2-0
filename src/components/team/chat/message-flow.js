// The workflow of one answer: the question it received, what the agent really did for it, then how it ended. Drawn by
// the original Defense workflow window, so it takes the shape of one of its missions.
const KIND = { globe: "search", doc: "observe", list: "decide", pen: "action", image: "action", bolt: "action", send: "publish", check: "proof", stop: "error" };
const line = (t, max = 160) => String(t || "").replace(/[*#`>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

function toStep(s) {
  if (s.k === "note") return { k: "decide", t: "Weighed what it found", d: s.t };
  if (s.k === "inspect") return { k: /^(Searched|Read the trends)/.test(s.t) ? "search" : "observe", t: s.t, d: (s.rows || []).map((r) => r.t).slice(0, 3).join(", "), sub: (s.rows || []).map((r) => ({ t: r.t, d: r.sub || "" })) };
  return { k: KIND[s.i] || "observe", t: s.t };
}

export function messageMission(m, question) {
  // a message's id starts with the moment it was asked (see uid in useTeamChats)
  const start = parseInt(m.id.slice(0, 8), 36), end = start + (m.secs || 1) * 1000, failed = !!m.err;
  return {
    id: `chat-${m.id}`, title: line(question, 90) || "Answer", start, end, sched: start, status: failed ? "failed" : "done", why: "", deliverable: "", proofs: [],
    steps: [
      { k: "observe", t: "Read your message", d: line(question) },
      ...m.steps.map(toStep),
      failed ? { k: "error", t: m.err === "stopped" ? "Stopped before the answer" : "Could not answer", d: line(m.t) || "You stopped this answer." } : { k: "proof", t: "Answered you", d: line(m.t) },
    ],
  };
}
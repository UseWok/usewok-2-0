import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import { askAgent } from "@/lib/team-fns";
import { AGENT } from "@/components/team/team-model";

// Same answers as the workspace AI chat when it cannot reply.
const ERR = {
  free_limit: "**You’ve used your 3 free questions for today.**\n\nChoose a plan to keep chatting with your team without limits.",
  paused: (a) => `**${a.name} is paused right now.**\n\nAsk again once the team is back on.`,
  other: "**I couldn’t reach your team.**\n\nSomething went wrong on our side. Please try again in a moment.",
};
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const Ctx = createContext(null);

// The conversations with the five agents, kept while you move between them. One answer runs like the workspace AI
// chat: "Thinking" while it works, each thing it read appears one by one, then "Worked for 6s" and the text.
export function TeamChatsProvider({ children }) {
  const { current: site } = useWs2();
  const qc = useQueryClient(), ask = useServerFn(askAgent);
  const [chats, setChats] = useState({}), [busy, setBusy] = useState({});
  const gen = useRef({}), timers = useRef({}), live = useRef({});
  const put = (key, f) => setChats((c) => ({ ...c, [key]: f(c[key] || []) }));
  const upd = (key, id, f) => put(key, (L) => L.map((m) => (m.id === id ? { ...m, ...(typeof f === "function" ? f(m) : f) } : m)));
  const flag = (key, v) => setBusy((b) => ({ ...b, [key]: v }));
  const later = (key, fn, ms) => { (timers.current[key] ||= []).push(setTimeout(fn, ms)); };

  // the conversations are kept per website on this device: back on the page, every finished message is still there
  const store = site?.id ? `tm-chats:${site.id}` : null, loaded = useRef(null);
  useEffect(() => {
    if (!store) return;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(store) || "{}") || {}; } catch { saved = {}; }
    loaded.current = store;
    setChats(saved);
  }, [store]);
  useEffect(() => {
    if (!store || loaded.current !== store) return;
    const keep = {};
    Object.entries(chats).forEach(([k, L]) => {
      const done = L.filter((m) => m.r === "u" || (m.phase !== "live" && m.t)).slice(-60).map((m) => (m.r === "a" ? { ...m, phase: "done" } : m));
      if (done.length) keep[k] = done;
    });
    try { localStorage.setItem(store, JSON.stringify(keep)); } catch { /* storage full */ }
  }, [chats, store]);

  function run(key, history) {
    const my = (gen.current[key] = (gen.current[key] || 0) + 1);
    const id = uid(), t0 = Date.now(), agent = AGENT[key];
    live.current[key] = id;
    put(key, (L) => [...L, { id, r: "a", t: "", steps: [], phase: "live" }]);
    flag(key, true);
    const alive = () => my === gen.current[key];
    const finish = (text, extra) => {
      if (!alive()) return;
      upd(key, id, { phase: "reveal", t: text, secs: Math.max(1, Math.round((Date.now() - t0) / 1000)), ...extra });
    };
    const play = (steps, done) => {
      let i = 0;
      const next = () => {
        if (!alive()) return;
        if (i >= steps.length) { later(key, done, 280); return; }
        const s = steps[i++];
        upd(key, id, (m) => ({ steps: [...m.steps, s] }));
        later(key, next, R(260, 440));
      };
      next();
    };
    const msgs = history.filter((m) => !m.err && m.t).slice(-24).map((m) => ({ role: m.r === "u" ? "user" : "assistant", content: m.t.slice(0, 1500) }));
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    ask({ data: { ws: site?.id, agent: key, messages: msgs } }).then((res) => {
      const steps = (res.reasoning || []).map((x) => ({ k: x.kind === "inspect" ? "inspect" : x.kind === "step" ? "step" : "note", t: x.text, i: x.icon, rows: x.rows }));
      play(steps, () => finish(res.answer, { saved: res.saved, viz: res.viz }));
      if (res.changed) ["team", "results", "team-tech"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    }).catch((e) => {
      const err = e?.message;
      const text = err === "free_limit" ? ERR.free_limit : err === "paused" ? ERR.paused(agent) : err?.startsWith("ai:") ? `**The AI provider refused the request.**\n\n${err.slice(3)}\n\nConnect or change the key in Administration, API keys.` : ERR.other;
      play([{ k: "step", i: "bolt", t: err === "free_limit" ? "Checking your questions left today" : `Connecting to ${agent.name}` }], () => finish(text, { err: true }));
    });
  }

  function halt(key) {
    gen.current[key] = (gen.current[key] || 0) + 1;
    (timers.current[key] || []).forEach(clearTimeout);
    timers.current[key] = [];
    const id = live.current[key];
    if (id) upd(key, id, (m) => (m.phase === "live" ? { phase: "done", err: "stopped", t: "" } : { phase: "done" }));
    live.current[key] = null;
    flag(key, false);
  }

  const api = {
    chats, busy,
    send(key, text) {
      if (busy[key]) return;
      const u = { id: uid(), r: "u", t: text };
      const history = [...(chats[key] || []), u];
      put(key, (L) => [...L, u]);
      run(key, history);
    },
    stop: halt,
    // the answer finished revealing: tools appear, the field is free again
    done(key, id) { upd(key, id, { phase: "done" }); if (live.current[key] === id) { live.current[key] = null; flag(key, false); } },
    regen(key, id) {
      if (busy[key]) return;
      const L = chats[key] || [], ix = L.findIndex((m) => m.id === id);
      if (ix < 0) return;
      put(key, (M) => M.filter((m) => m.id !== id));
      run(key, L.slice(0, ix));
    },
    clear(key) { halt(key); put(key, () => []); },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** The conversation with one agent. */
export function useTeamChat(key) {
  const c = useContext(Ctx);
  return {
    msgs: c.chats[key] || [], busy: !!c.busy[key],
    send: (t) => c.send(key, t), stop: () => c.stop(key), done: (id) => c.done(key, id), regen: (id) => c.regen(key, id), clear: () => c.clear(key),
  };
}
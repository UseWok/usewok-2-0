import { useEffect, useMemo, useRef, useState } from "react";
import LegacyShadow from "@/components/legacy/LegacyShadow";
import AgentSkeleton from "@/components/team/AgentSkeleton";
import { dfAgent, openDfFlow, useDfRaw, useTrends } from "@/components/legacy/useDfRaw";
import { useWs2 } from "@/components/ws2/Ws2Provider";

// The agent's work, drawn by the original Defense page's own code (public/tt-df-stream.js): each mission with its
// title, the "Working" / "Duration" disclosure (open while the agent works), every step with its chevron, its
// logos, the web results and the connected tools, then the agent's briefing. The workflow button opens the
// original workflow window (public/tt-df-flow.js).
export default function DefenseWork({ agent, sample, onShown }) {
  const { current, dark } = useWs2() || {};
  const [inner, setInner] = useState(null);
  const [ready, setReady] = useState(false);
  const { raw: records, err } = useDfRaw(current?.id, sample);
  // Atlas also reads the trends, told as one of his missions like in the original workspace
  const trends = useTrends(current?.id, agent.key === "atlas");
  const raw = useMemo(() => (records && trends ? { ...records, trends } : records), [records, trends]);
  const st = useRef({ model: null, a: null, mounted: null });

  useEffect(() => {
    if (!inner || !raw || !window.ttDfStream) return;
    const paint = () => {
      const model = window.ttDfModel.build(raw);
      const a = dfAgent(model, agent);
      if (!a) { setReady(true); return; }
      st.current.model = model; st.current.a = a;
      if (st.current.mounted !== inner) { window.ttDfStream.mount(inner); st.current.mounted = inner; }
      window.ttDfStream.show(a, model);
      setReady(true);
    };
    paint();
    onShown?.();
    // the clock of a running mission moves, like on the original page
    const t = setInterval(paint, 5000);
    return () => clearInterval(t);
  }, [inner, raw, agent]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!inner) return;
    const onClick = (e) => {
      const b = e.target.closest("[data-df-flow]");
      const { a, model } = st.current;
      if (!b || !a) return;
      e.preventDefault();
      const id = b.getAttribute("data-df-flow");
      openDfFlow(a, a.missions.find((x) => x.id === id) || a.next, model, dark);
    };
    inner.addEventListener("click", onClick);
    return () => inner.removeEventListener("click", onClick);
  }, [inner, dark]);

  if (err) return <p className="tm-dfw-err">{err}</p>;
  return (
    <>
      {!ready && <AgentSkeleton />}
      <div hidden={!ready || undefined}><LegacyShadow dark={dark} onInner={setInner} hostClass="tm-dfw" /></div>
    </>
  );
}
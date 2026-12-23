import { useEffect, useRef, useState } from "react";
import { toolScripts } from "@/lib/free-tools";

const loaded = new Map();
function load(src) {
  if (!loaded.has(src)) {
    loaded.set(src, new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => { loaded.delete(src); s.remove(); reject(new Error("The tool could not be loaded.")); };
      document.head.appendChild(s);
    }));
  }
  return loaded.get(src);
}

/** One free tool running inside the workspace: the same engine as its public page. */
export default function ToolHost({ tool }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    const el = box.current;
    setFailed(false);
    toolScripts(tool).reduce((p, src) => p.then(() => load(src)), Promise.resolve())
      .then(() => { if (live) window.ttFree.mount(el, tool.id); }, () => { if (live) setFailed(true); });
    return () => { live = false; el.innerHTML = ""; };
  }, [tool, attempt]);
  return (
    <>
      {failed && <p role="alert">This tool could not be loaded. <button type="button" className="underline" onClick={() => setAttempt((n) => n + 1)}>Try again</button></p>}
      <div ref={box} className="ft" style={{ "--a": tool.a }} data-tt-notr="" />
    </>
  );
}
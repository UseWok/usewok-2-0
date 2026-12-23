import { useEffect, useState } from "react";
import { Brain } from "lucide-react";

// After a memory is saved: a small notification with the memory score filling from its old value to the new one,
// then it fades away on its own.
export default function MemoryToast({ from, to, onEnd }) {
  const [pct, setPct] = useState(from);
  const [out, setOut] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setPct(to), 350);
    const b = setTimeout(() => setOut(true), 3600);
    const c = setTimeout(onEnd, 3900);
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="tm-mtoast" data-out={out || undefined} role="status">
      <span className="tm-mtoast-ic"><Brain aria-hidden="true" /></span>
      <div>
        <p><b>Memory {to}%</b>{to > from && <em>+{to - from}%</em>}</p>
        <small>The higher it is, the more precisely your team works for you.</small>
        <span className="tm-mtoast-bar"><i style={{ width: `${pct}%` }} /></span>
      </div>
    </div>
  );
}
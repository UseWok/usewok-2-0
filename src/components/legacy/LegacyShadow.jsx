import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { legacySheets } from "@/components/legacy/legacy-assets";

// A piece of the original workspace: a shadow root carrying the workspace's own styles, so its markup renders exactly
// as it did there. React children are portaled inside; onInner hands the wrapper to the original scripts.
export default function LegacyShadow({ dark, className = "", attrs, onInner, children, hostClass, fallback }) {
  const host = useRef(null);
  const [inner, setInner] = useState(null);

  useEffect(() => {
    const el = host.current;
    const root = el.shadowRoot || el.attachShadow({ mode: "open" });
    let alive = true;
    legacySheets().then((sheets) => {
      if (!alive) return;
      root.adoptedStyleSheets = sheets;
      let div = root.querySelector(".tt-lg");
      if (!div) { div = document.createElement("div"); root.appendChild(div); }
      setInner(div);
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!inner) return;
    inner.className = `tt-lg tt-dftv ${className}${dark ? " dark" : ""}`;
    Object.entries(attrs || {}).forEach(([k, v]) => (v == null || v === false ? inner.removeAttribute(k) : inner.setAttribute(k, v === true ? "" : v)));
  }, [inner, dark, className, attrs]);

  useEffect(() => { if (inner) onInner?.(inner); }, [inner]); // eslint-disable-line react-hooks/exhaustive-deps

  // the fallback (a skeleton) sits next to the host: a shadow host never shows its own light children
  return (
    <>
      {!inner && fallback}
      <div ref={host} className={hostClass} hidden={!inner || undefined}>{inner && children ? createPortal(children, inner) : null}</div>
    </>
  );
}
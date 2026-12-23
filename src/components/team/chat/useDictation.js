import { useEffect, useRef, useState } from "react";

// The workspace AI chat's mic: the browser's own speech recognition, the words appended to the field as they come.
export function useDictation(onText) {
  const [ok, setOk] = useState(false);
  const [on, setOn] = useState(false);
  const rec = useRef(null);
  const cb = useRef(onText);
  cb.current = onText;

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.continuous = false;
    r.interimResults = false;
    r.lang = navigator.language || "en-US";
    r.onresult = (e) => { const t = Array.from(e.results).map((x) => x[0].transcript).join(" ").trim(); if (t) cb.current(t); };
    r.onend = () => setOn(false);
    r.onerror = () => setOn(false);
    rec.current = r;
    setOk(true);
    return () => { try { r.abort(); } catch { /* idle */ } };
  }, []);

  const toggle = () => {
    const r = rec.current;
    if (!r) return;
    if (on) { r.stop(); return; }
    try { r.start(); setOn(true); } catch { setOn(false); }
  };
  return { ok, on, toggle };
}
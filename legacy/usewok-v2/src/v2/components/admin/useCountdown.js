import { useEffect, useState } from "react";

const two = (n) => String(n).padStart(2, "0");

// "8j 06:39:41" until the date, ticking every second (started after mount, so no hydration mismatch)
export default function useCountdown(endIso) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now == null || !endIso) return "";
  let s = Math.max(0, Math.floor((Date.parse(endIso) - now) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  return `${d}j ${two(Math.floor(s / 3600))}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}`;
}
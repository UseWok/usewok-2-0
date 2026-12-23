import { useRef } from "react";
import { useWs2 } from "@/components/ws2/Ws2Provider";

const Loupe = () => (
  <svg className="ws2-site-loupe" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M8.92773 8.92676L12.5421 12.5411" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.83301 10.208C8.24925 10.208 10.208 8.24925 10.208 5.83301C10.208 3.41676 8.24925 1.45801 5.83301 1.45801C3.41676 1.45801 1.45801 3.41676 1.45801 5.83301C1.45801 8.24925 3.41676 10.208 5.83301 10.208Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// The loupe stays still; the name opens the original workspace switcher window under it.
export default function Ws2SiteSwitcher() {
  const { current, loading, openOld } = useWs2();
  const btn = useRef(null);
  return (
    <div className="ws2-site">
      <Loupe />
      {loading ? <i className="ws2-site-bar" /> : (
        <button ref={btn} type="button" className="ws2-site-name" aria-label="Switch website"
          onClick={() => openOld("sites", { anchor: btn.current, expect: current?.id })}>
          {current?.name || "Add a website"}
          <svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3.5 4.75L6 7.25l2.5-2.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      )}
    </div>
  );
}
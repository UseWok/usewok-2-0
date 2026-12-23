import { Lightbulb } from "lucide-react";
import Ws2SiteSwitcher from "@/components/ws2/Ws2SiteSwitcher";
import { useWs2 } from "@/components/ws2/Ws2Provider";

// The Ad Explorer miniature's header (illu_product_ad__header): loupe + label on the left, two grey buttons on the right.
export default function Ws2Header() {
  const { openOld, warmOld } = useWs2();
  return (
    <header className="ws2-header" onPointerEnter={warmOld} onFocus={warmOld}>
      <Ws2SiteSwitcher />
      <div className="ws2-hd-actions">
        <button type="button" className="ws2-hd-btn" onClick={(e) => openOld("referral", { anchor: e.currentTarget })}>
          <span>Invite a friend</span>
        </button>
        <button type="button" className="ws2-hd-btn" aria-label="Submit an idea" data-tip="Submit an idea" data-tip-align="end" onClick={(e) => openOld("idea", { anchor: e.currentTarget })}>
          <Lightbulb aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
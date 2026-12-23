import { useRef } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import { initials } from "@/lib/ws2-api";

// The profile square opens the original workspace's own account menu (settings, theme, usage, sign out…),
// placed next to this square exactly as it is placed next to its own.
export default function Ws2AccountMenu() {
  const { user } = useAuth();
  const { account, openOld, warmOld } = useWs2();
  const btn = useRef(null);
  const name = account?.name || user?.full_name || user?.email || "";
  return (
    <button ref={btn} type="button" className="ws2-profile" aria-label="Account" title={name} onPointerEnter={warmOld} onFocus={warmOld}
      onClick={() => openOld("account", { anchor: btn.current })}>
      {account?.avatar ? <img src={account.avatar} alt="" /> : <span>{initials(name)}</span>}
    </button>
  );
}
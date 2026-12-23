import { Link } from "@tanstack/react-router";
import { Ws2Icons } from "@/components/ws2/Ws2Icons";
import Ws2AccountMenu from "@/components/ws2/Ws2AccountMenu";

export const WS2_PAGES = [
  [
    { to: "/workspace", label: "Home", icon: "home", exact: true },
    { to: "/workspace/market", label: "Market", icon: "market" },
    { to: "/workspace/results", label: "Results", icon: "results" },
    { to: "/workspace/explorer", label: "AI Explorer", icon: "explorer" },
  ],
  [
    { to: "/workspace/studio", label: "Studio", icon: "studio" },
    { to: "/workspace/team", label: "Team", icon: "team" },
    { to: "/workspace/tools", label: "Tools", icon: "tools" },
  ],
];

export default function Ws2Sidebar() {
  return (
    <nav className="ws2-sidebar" aria-label="Workspace">
      <Link to="/workspace" className="ws2-logo" aria-label="Home"><img src="/ai/mini.png" alt="" /></Link>
      <div className="ws2-groups">
        {WS2_PAGES.map((group, i) => (
          <div key={i} className="ws2-groups">
            {i > 0 && <div className="ws2-sep" />}
            <div className="ws2-group">
              {group.map((p) => (
                <Link
                  key={p.to}
                  to={p.to}
                  title={p.label}
                  aria-label={p.label}
                  className="ws2-icon"
                  activeOptions={{ exact: !!p.exact }}
                  activeProps={{ className: "cc-active" }}
                >
                  {Ws2Icons[p.icon]}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="ws2-sidebar-foot"><Ws2AccountMenu /></div>
    </nav>
  );
}
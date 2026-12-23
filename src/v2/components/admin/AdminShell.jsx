// Branding of the development-only admin shell. No changes to the V1 head.
import { useEffect as useAdminV2Effect } from "react";
function useAdminV2TabBranding() {
  useAdminV2Effect(() => {
    const adminPath = location.pathname.startsWith("/__dev/admin-v2") || location.pathname.startsWith("/admin");
    if (!adminPath) return;
    const head = document.head;
    const title = "Administration — UseWok";
    const href = "/logo.png?v=7e4795f1094c";
    const previousTitle = document.title;
    const previousIcons = [...head.querySelectorAll('link[rel~="icon"]')].map(n => n.cloneNode(true));
    const fix = () => {
      if (!location.pathname.startsWith("/__dev/admin-v2") && !location.pathname.startsWith("/admin")) return;
      if (document.title !== title) document.title = title;
      const icons = [...head.querySelectorAll('link[rel~="icon"]')];
      let own = icons.find(n => n.dataset.uwAdminIcon === "1");
      if (!own) {
        own = document.createElement("link");
        own.rel = "icon"; own.type = "image/png"; own.dataset.uwAdminIcon = "1";
        own.setAttribute("href", href); head.appendChild(own);
      }
      if (own.getAttribute("href") !== href) own.setAttribute("href", href);
      icons.filter(n => n !== own).forEach(n => n.remove());
    };
    fix();
    const observer = new MutationObserver(fix);
    observer.observe(head, {childList:true, subtree:true, attributes:true, attributeFilter:["href","rel"], characterData:true});
    return () => {
      observer.disconnect();
      const own = head.querySelector('link[data-uw-admin-icon="1"]');
      if (own) {
        own.remove();
        if (!head.querySelector('link[rel~="icon"]')) previousIcons.forEach(n => head.appendChild(n));
      }
      if (document.title === title) document.title = previousTitle;
    };
  }, []);
}

import "@/v2/admin-theme.css";
import { NavLink as Link, useLocation } from "@/v2/router-shim";
import { BadgePercent, Bell, CreditCard, Globe, Megaphone, Users, MessagesSquare, Newspaper, BookOpen, SlidersHorizontal, Plug, KeyRound, Mail } from "lucide-react";

// laid out like the workspace's settings window: a side menu, then one panel per section
export default function AdminShell({ children }) {
  useAdminV2TabBranding();
  const { pathname } = useLocation();
  const root = pathname.startsWith("/__dev/admin-v2") ? "/__dev/admin-v2" : "/admin";
  const NAV = [
    ['Operations', [[root + '/operations', 'AI operations', SlidersHorizontal], [root + '/api-keys', 'API keys', KeyRound], [root + '/integrations', 'Integrations', Plug]]],
    ["Marketing", [[root + "/promotions", "Promotions", BadgePercent], [root + "/announcements", "Annonces", Megaphone], [root + "/notifications", "Notifications", Bell], [root + "/articles", "Articles", Newspaper], [root + "/documentation", "Documentation", BookOpen]]],
    ["Offre", [[root + "/pricing", "Tarifs des plans", CreditCard]]],
    ["Clients", [[root + "/customers", "Clients", Users], [root + "/leads", "Email leads", Mail], [root + "/support", "Discussions", MessagesSquare], [root + "/directory", "Directories", Globe]]],
  ];
  return (
    <div className="uw-admin-v2 flex min-h-dvh flex-col gap-2 bg-muted p-2 md:flex-row">
      <aside className="flex shrink-0 flex-col gap-4 p-2 md:w-56">
        <div className="flex items-center gap-2 px-2 pt-1">
          <img src="/logo.png" alt="" className="h-6 w-6 rounded-md" />
          <span className="text-sm font-semibold">Administration</span>
        </div>
        <nav className="flex gap-4 overflow-x-auto md:flex-col">
          {NAV.map(([group, items]) => (
            <div key={group} className="flex shrink-0 flex-col gap-0.5">
              <span className="px-2 pb-1 text-xs font-medium text-muted-foreground">{group}</span>
              {items.map(([to, label, Icon]) => (
                <Link
                  key={to}
                  to={to}
                  className={({ isActive }) => "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-foreground/80 transition-colors hover:bg-foreground/[0.05] hover:text-foreground" + (isActive ? " bg-background font-medium text-foreground shadow-sm hover:bg-background" : "")}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 rounded-xl border border-border bg-background">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-8 md:px-8">{children}</div>
      </main>
    </div>
  );
}
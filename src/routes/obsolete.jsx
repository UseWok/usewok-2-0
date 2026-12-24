import { useEffect, useRef } from "react";
import { Outlet, createFileRoute, redirect, useRouterState } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import Ws2Sidebar from "@/components/ws2/Ws2Sidebar";
import Ws2Header from "@/components/ws2/Ws2Header";
import Ws2Maintenance from "@/components/ws2/Ws2Maintenance";
import { Ws2Provider, useWs2 } from "@/components/ws2/Ws2Provider";
import { AGENT } from "@/components/team/team-model";
import { ws2Api } from "@/lib/ws2-api";
import ws2Css from "@/styles/ws2.css?url";

export const Route = createFileRoute("/obsolete")({
  ssr: false,
  // This workspace is for administrators only; every other account opens /workspace. The data behind it is
  // checked per caller by each API, this only decides which screen opens.
  beforeLoad: async (opts) => {
    const gate = await requireSignedIn(opts);
    if (gate.user?.role !== "admin") throw redirect({ href: "/workspace", reloadDocument: true });
    return gate;
  },
  errorComponent: AuthGateError,
  head: () => ({
    meta: [{ name: "robots", content: "noindex" }],
    links: [
      { rel: "stylesheet", href: ws2Css },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Instrument+Sans:wght@500;600&display=swap" },
    ],
  }),
  component: () => (
    <Ws2Provider>
      <Ws2Layout />
    </Ws2Provider>
  ),
});

function Ws2Layout() {
  const { dark } = useWs2();
  // The account's place is decided by the server: an unfinished questionnaire resumes before the workspace opens,
  // and the "coming soon" switch applies here like everywhere else.
  useEffect(() => {
    ws2Api("/api/access", { method: "POST", body: { path: "/obsolete" } })
      .then((access) => { if (access.redirect) window.location.replace(access.redirect); })
      .catch(() => {});
  }, []);
  // the page behind the workspace (overscroll, rubber-band, safe areas) takes the workspace's own colour
  useEffect(() => {
    const r = document.documentElement;
    r.dataset.ws2 = dark ? "dark" : "light";
    return () => { delete r.dataset.ws2; };
  }, [dark]);

  // every page opens at its top: the shared scroll area (and any scroll area inside it) is reset on each page change
  const path = useRouterState({ select: (s) => s.location.pathname });
  const body = useRef(null);
  useEffect(() => {
    const b = body.current;
    // an agent's page is a conversation: it opens on its latest message instead (useStickBottom)
    if (!b || AGENT[path.split("/obsolete/team/")[1]?.replace(/\/$/, "")]) return;
    b.scrollTop = 0;
    requestAnimationFrame(() => { b.scrollTop = 0; b.querySelectorAll(".tm-main,.tt-ai__col,[data-scroll-top]").forEach((x) => { x.scrollTop = 0; }); });
  }, [path]);

  // the exact height of the page area (a banner above it makes it shorter), for the columns that fill it
  useEffect(() => {
    const b = body.current;
    const ro = new ResizeObserver(() => b.style.setProperty("--ws2-h", `${b.clientHeight}px`));
    ro.observe(b);
    return () => ro.disconnect();
  }, []);

  return (
    <div className={dark ? "ws2 dark" : "ws2"}>
      <Ws2Sidebar />
      <div className="ws2-main">
        <Ws2Maintenance />
        <Ws2Header />
        <main className="ws2-body" ref={body}>
          <div className="ws2-content"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { toast } from "sonner";

// The original workspace, loaded on the first window request. Its own windows (profile menu, settings, theme,
// referral, idea, create website…) open from here unchanged, above the new workspace; nothing else of it shows.
const HIDE_CSS =
  "html,body,html[data-tt-loading]{background:transparent!important}" +
  "[data-testid=app-shell],#tt-wsl,[data-tt-wsload],.tt-mlogo,#tt-mtop{visibility:hidden!important}" +
  // admin announcements and the What's new window are the only things shown from the original page: they stay visible
  '[data-testid="workspace announcement"],[data-testid="home announcement dialog"],[data-testid="whats new dialog"]{visibility:visible!important}' +
  "#tt-wsl{display:none!important}" +
  "html body .intercom-lightweight-app-launcher{visibility:hidden!important}" +
  // switcher opened alone: its account menu stays invisible
  "html[data-ws2-sites] #tt-portal-account [data-testid='account menu']{visibility:hidden!important;pointer-events:none!important}" +
  // the What's new page, opened from an announcement or the What's new window, shows as the full old page
  "html[data-ws2-page] [data-testid=app-shell]{visibility:visible!important}html[data-ws2-page] body{background:var(--background,#fff)!important}";
// admin announcements (corner card, large window) and the What's new window: the frame shows while one is on screen
const ADMIN = '[data-testid="workspace announcement"],[data-testid="home announcement dialog"],[data-testid="whats new dialog"]';
// any page of the original workspace (its page names can contain dashes: ai-explorer, settings-profile…)
const IN_WORKSPACE = /^\/(workspace|(en|fr|es|de|it|pt|nl|zh)\/[^/]+(\/[a-z][a-z0-9-]{1,40})?)\/?$/;
// also the windows opened on top of a window (connect, confirm, drawers, dropdowns): their backdrop closes only them,
// otherwise the page under them closes and they come back on the next window opened
const FLOATING = '[id^="tt-portal-"],[role=dialog],[role=menu],[data-side],[data-base-ui-portal],' +
  ".tt-pop,.tt-d3,.tt-cf,.tt-cf-bd,.tt-sd,.tt-day,.tt-dfm,[data-ttb-dialog],[data-ttb-backdrop]";

// an element that is genuinely on screen: a leftover that is hidden or faded out is not
const seen = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return false;
  const cs = el.ownerDocument.defaultView.getComputedStyle(el);
  return cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity || 1) > 0.02;
};

// "workspace" becomes "website" in the create window
const renameWebsite = (root) => {
  const walk = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (/workspace/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/Workspace/g, "Website").replace(/workspace/g, "website");
  }
  root.querySelectorAll("input[placeholder]").forEach((i) => { i.placeholder = i.placeholder.replace(/Workspace/g, "Website").replace(/workspace/g, "website"); });
};

const Ws2Bridge = forwardRef(function Ws2Bridge({ onTheme, onSites }, ref) {
  const frame = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const shownRef = useRef(false);
  const sitesAt = useRef(0);
  const miss = useRef(0);
  const lost = useRef(false);
  const busy = useRef(false);
  const blocked = useRef(false);
  const show = (v) => { shownRef.current = v; setShown(v); };
  const win = () => frame.current?.contentWindow;
  const ready = () => {
    const w = win();
    try { return !!(w && w.ttGo && w.ttState && w.ttPartsReady); } catch { return false; }
  };
  const until = (test, ms = 30000) => new Promise((resolve) => {
    const t0 = Date.now();
    const tick = () => (test() ? resolve(true) : lost.current || Date.now() - t0 > ms ? resolve(false) : setTimeout(tick, 80));
    tick();
  });
  const close = () => { try { win()?.ttGo({ modal: null }); } catch { /* gone */ } show(false); };

  // The original workspace switcher (the account menu's side panel), opened alone under the header's site button.
  const openSites = (w, anchor) => {
    const d = w.document;
    sitesAt.current = Date.now();
    d.documentElement.setAttribute("data-ws2-sites", "");
    w.ttGo({ modal: "account" });
    show(true);
    requestAnimationFrame(() => {
      const sw = d.querySelector('#tt-portal-account [data-testid="account menu workspace switcher"]');
      const sub = d.getElementById("tt-ws-sub");
      if (!sw || !sub) return close();
      if (!sub.hasAttribute("data-on")) sw.click();
      const create = sub.querySelector("[data-tt-wscreate]");
      if (create) renameWebsite(create);
      if (anchor) {
        const r = anchor.getBoundingClientRect();
        sub.style.left = `${Math.max(8, r.left)}px`;
        sub.style.top = `${r.bottom + 6}px`;
      }
    });
  };

  // The account menu, placed every time the same way: to the right of the profile square, its bottom on the square's
  // bottom line (above or below it when there is no room on the right), then the same open motion on every opening.
  const placeAccount = (w, anchor) => {
    const d = w.document;
    const pos = d.querySelector('#tt-portal-account [data-side][role="presentation"]');
    const menu = d.querySelector('#tt-portal-account [data-testid="account menu"]');
    if (!pos || !menu || !anchor) return;
    // a switcher placed under the header earlier must open beside the menu again
    const sub = d.getElementById("tt-ws-sub");
    if (sub) { sub.style.left = ""; sub.style.top = ""; }
    const r = anchor.getBoundingClientRect(), vw = w.innerWidth, vh = w.innerHeight;
    pos.style.transform = "none";
    const o = pos.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
    const clamp = (v, max) => Math.max(8, Math.min(v, max));
    const side = r.right + 12 + mw <= vw - 8;
    const x = side ? r.right + 12 : clamp(r.right - mw, vw - 8 - mw);
    const y = side ? clamp(r.bottom - mh, vh - 8 - mh) : r.top - 4 - mh >= 8 ? r.top - 4 - mh : clamp(r.bottom + 4, vh - 8 - mh);
    pos.style.transform = `translate(${Math.round(x - o.left)}px,${Math.round(y - o.top)}px)`;
    menu.style.transformOrigin = side ? "left bottom" : y < r.top ? "right bottom" : "right top";
    // after the page's own open handlers (queued as microtasks by the same change), so this motion is the last word
    queueMicrotask(() => {
      menu.getAnimations().forEach((a) => a.cancel());
      if (w.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      menu.animate([{ opacity: 0, transform: "translateY(4px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.22,1,.36,1)" });
    });
  };

  useImperativeHandle(ref, () => ({
    // anchor: element of the new workspace the window opens from (the profile square for the account menu)
    // expect: id of the site shown in the header; the switcher waits until the original workspace has loaded it
    async open(modal, { anchor, expect } = {}) {
      if (busy.current) return;
      busy.current = true;
      // the frame left the workspace earlier (sign-in page, error page): it starts again from the workspace
      if (lost.current && frame.current) { lost.current = false; blocked.current = false; frame.current.src = "/workspace"; }
      setMounted(true);
      anchor?.setAttribute("data-ws2-busy", "");
      document.documentElement.style.cursor = "progress";
      const ok = await until(ready);
      if (ok && expect) await until(() => { try { return win().ttWS?.list().some((s) => s.id === expect); } catch { return false; } }, 6000);
      document.documentElement.style.cursor = "";
      anchor?.removeAttribute("data-ws2-busy");
      busy.current = false;
      if (!ok) {
        toast.error(blocked.current ? "This window is blocked by the site's frame protection." : lost.current ? "Your session needs a refresh. Reload the page and try again." : "This window could not open. Check your connection and try again.");
        return;
      }
      const w = win();
      w.document.querySelectorAll('[data-testid="sidebar account trigger"],[data-testid="mobile account trigger"]').forEach((t) => {
        if (anchor) t.getBoundingClientRect = () => anchor.getBoundingClientRect();
      });
      if (modal === "sites") return openSites(w, anchor);
      w.document.documentElement.removeAttribute("data-ws2-sites");
      w.ttGo({ modal });
      if (modal === "account") placeAccount(w, anchor);
      show(true);
      if (modal === "newws") setTimeout(() => { const p = w.document.getElementById("tt-portal-newws"); if (p) renameWebsite(p); }, 0);
    },
    reload() { if (mounted) win()?.location.reload(); },
    // starts the original workspace ahead of the click, so the window opens at once
    warm() { setMounted(true); },
  }));

  // Hides the overlay as soon as no window of the original workspace is open, and follows its theme.
  useEffect(() => {
    if (!mounted) return;
    const id = setInterval(() => {
      let w;
      try { w = win(); if (!w?.document?.documentElement) return; } catch { return; }
      // only once the original workspace has booted and synced its theme: before that its page is still on defaults
      if (w.ttState && w.__ttThemeSync) onTheme(w.document.documentElement.classList.contains("dark"));
      // same color scheme on the frame as in its page, otherwise the browser paints the frame opaque
      const scheme = w.getComputedStyle(w.document.documentElement).colorScheme || "normal";
      if (frame.current && frame.current.style.colorScheme !== scheme) frame.current.style.colorScheme = scheme;
      if (!w.ttState) return;
      const root = w.document.documentElement;
      // a window only counts while it is really on screen: an element left hidden (or faded out) in the page must never
      // keep the frame over the new workspace, where it would swallow every click without showing anything
      const admin = [...w.document.querySelectorAll(ADMIN)].some(seen), page = w.ttState.view === "changelog";
      root.toggleAttribute("data-ws2-page", page);
      if ((admin || page) && !shownRef.current) show(true);
      if (admin || page) return;
      if (!shownRef.current) return;
      // nothing of the original page is on screen: the frame must not stay over the new workspace, where it would
      // swallow every click without showing anything (a window left open in its state but never painted)
      const layer = !!w.ttState.modal || [...w.document.querySelectorAll('[id^="tt-portal-"]')].some(seen);
      miss.current = layer ? 0 : miss.current + 1;
      if (miss.current >= 10) { miss.current = 0; w.ttGo({ modal: null }); show(false); }
      // the switcher closed itself (a site chosen, "create" clicked): close its hidden account menu too
      if (root.hasAttribute("data-ws2-sites") && Date.now() - sitesAt.current > 500 && w.ttState.modal === "account" && !w.document.querySelector("#tt-ws-sub[data-on]")) w.ttGo({ modal: null });
      const leaving = w.document.querySelector('[id^="tt-portal-"][data-tt-out]');
      if (!w.ttState.modal && !leaving) { root.removeAttribute("data-ws2-sites"); show(false); }
    }, 150);
    return () => clearInterval(id);
  }, [mounted, onTheme]);

  const onLoad = () => {
    const w = win();
    let path = "";
    // an unreadable frame means the browser refused to show the page in a frame (the app's iFrame setting): stop waiting at once
    try { path = w.location.pathname; } catch { blocked.current = true; lost.current = true; show(false); return; }
    if (!IN_WORKSPACE.test(path)) {
      // Signing out, pricing, docs… chosen in an open window: the whole tab follows. Anything else stays inside.
      if (shownRef.current) window.location.href = w.location.href;
      else { lost.current = true; show(false); }
      return;
    }
    lost.current = false;
    const st = w.document.createElement("style");
    st.textContent = HIDE_CSS;
    w.document.head.appendChild(st);
    // A click outside every window closes it, so the new workspace never stays covered.
    w.document.addEventListener("pointerdown", (e) => {
      if (!shownRef.current || e.target.closest?.(FLOATING) || e.target.closest?.(ADMIN)) return;
      const root = w.document.documentElement;
      if (root.hasAttribute("data-ws2-page")) return;
      e.preventDefault(); e.stopPropagation();
      // the corner card is already marked seen: a click elsewhere dismisses it
      w.document.querySelector('[data-testid="workspace announcement"]')?.remove();
      close();
    }, true);
    // opened alone, the switcher stays open when the pointer leaves it (no menu beside it to return to)
    w.document.getElementById("tt-portal-account")?.addEventListener("mouseleave", (e) => {
      if (e.target.id === "tt-ws-sub" && w.document.documentElement.hasAttribute("data-ws2-sites")) e.stopPropagation();
    }, true);
    w.addEventListener("keydown", (e) => { if (e.key === "Escape" && w.ttState?.view === "changelog" && !w.ttState.modal) w.ttGo({ view: "home" }); if (e.key === "Escape") setTimeout(() => { if (!w.ttState?.modal) show(false); }, 0); });
    onSites();
  };

  if (!mounted) return null;
  return (
    <iframe
      ref={frame}
      src="/workspace"
      title="Workspace windows"
      onLoad={onLoad}
      className="ws2-bridge"
      data-shown={shown || undefined}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
    />
  );
});

export default Ws2Bridge;
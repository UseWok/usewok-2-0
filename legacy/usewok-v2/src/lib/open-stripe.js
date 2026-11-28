import { askConfirm } from "@/components/ui/ask-dialog";

/** Opens a Stripe page (Checkout, billing portal, invoices) in a new tab so the app stays open behind it.
 *  A new tab opened after a network wait is often blocked; inside an embedded preview, Stripe also refuses to load in
 *  the frame (blank page). Then one designed window asks for a click and opens it from that click; outside a frame the
 *  same tab is used. Returns true when a new tab opened (the caller should stop its loading state). */
const framed = () => { try { return window.self !== window.top; } catch { return true; } };
const tryOpen = (url) => { let tab = null; try { tab = window.open(url, "_blank"); } catch { tab = null; } if (tab) { try { tab.opener = null; } catch { /* cross-origin already */ } } return tab; };

export function openStripe(url) {
  if (tryOpen(url)) return true;
  if (!framed()) { window.location.assign(url); return false; }
  askConfirm({ title: "Your secure page is ready", description: "Stripe opens in a new tab, so this page stays open behind it.", confirmLabel: "Open Stripe", cancelLabel: "Not now" })
    .then((ok) => { if (ok && !tryOpen(url)) { try { window.top.location.href = url; } catch { window.location.assign(url); } } })
    .catch(() => null);
  return true;
}

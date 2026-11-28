// Google's favicon service returns a generic 16px globe when a site has no icon.
// Treat that placeholder as a failed load so every logo falls back to the brand initial.
export function installFaviconGuard() {
  if (typeof document === "undefined") return;
  document.addEventListener("load", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (!/google\.com\/s2\/favicons|gstatic\.com\/faviconV2/.test(img.currentSrc || img.src)) return;
    if (img.naturalWidth > 0 && img.naturalWidth <= 16) img.dispatchEvent(new Event("error"));
  }, true);
}

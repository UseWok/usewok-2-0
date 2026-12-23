// Editor preview only: tells the Base44 editor the page has loaded, so its loading screen goes away.
// Does nothing when the page is opened directly (published site, new tab).
(function () {
  if (window.__uwPreviewMount || window.self === window.top) return;
  window.__uwPreviewMount = true;
  function ping() {
    try { window.parent.postMessage({ type: "sandbox:onMounted" }, "*"); } catch (e) {}
  }
  function mark() {
    if (document.body && !document.body.querySelector("[data-dynamic-content]")) {
      var m = document.createElement("div");
      m.setAttribute("data-dynamic-content", "usewok-page");
      m.hidden = true;
      document.body.insertBefore(m, document.body.firstChild);
    }
    ping();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mark, { once: true });
  else mark();
  window.addEventListener("load", ping);
  var n = 0, t = setInterval(function () { ping(); if (++n > 40) clearInterval(t); }, 250);
})();

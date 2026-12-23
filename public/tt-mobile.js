(function () {
  // Mobile polish for the saved pages:
  // - animations stay fluid on phones (no expensive blurs, GPU-only transforms)
  // - the desktop hover lift becomes a tap feedback on touch screens
  // - plan cards stack cleanly on a phone
  // - the AI panel animates on transform/opacity only
  // It also records the visitor's own language choice: machine translation is never automatic.
  var d = document;
  if (d.getElementById("tt-mobile-css")) return;

  var touch = false;
  try { touch = matchMedia("(hover:none)").matches || "ontouchstart" in window; } catch (e) {}
  if (touch) d.documentElement.classList.add("tt-touch");

  // Translation is opt-in: picking a language is what turns it on, and the page comes back fully
  // translated in one pass (never half translated). The public site menu translates in place instead.
  d.addEventListener(
    "click",
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var pick = t.closest("[data-tt-lang],.local_link[hreflang],[data-tt-translate]");
      if (!pick) return;
      try { sessionStorage.setItem("tt-tr-on", "1"); } catch (x) {}
      // The account menu already applies the selected language in place.
    },
    true,
  );

  var css =
    // ---- fluid animations on phones ----
    "@media (max-width:820px){" +
    // decorative glows are the heaviest paint cost on a phone; the layout does not depend on them
    '[class*="blur-"]{filter:none!important}' +
    '[data-marquee-list],[class*="marquee_list"],[class*="marquee"][class*="list"]{will-change:transform;transform:translateZ(0);backface-visibility:hidden}' +
    ".marquee_logo img{transform:translateZ(0)}" +
    "}" +
    "@media (max-width:767px){" +
    "html{scroll-behavior:auto}" +
    // the chat panel moves on transform/opacity only, so opening it never drops frames
    "#tt-ai,#tt-ai .tt-ai__col{will-change:transform,opacity;transform:translateZ(0);backface-visibility:hidden}" +
    "#tt-ai .tt-ai__col{transition:transform .26s cubic-bezier(.22,1,.36,1),opacity .2s ease!important}" +
    "#tt-ai *{backface-visibility:hidden}" +
    // plan cards (onboarding and upgrade): one readable column, price block above the features
    ".plan-card{display:flex!important;flex-direction:column!important;gap:.75em!important}" +
    '[class*="@container/price"],[class*="container/price"]{align-items:flex-start!important;padding-left:0!important}' +
    '[data-testid^="billing plan "]{min-width:0!important}' +
    ".plan_row{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
    "}" +
    // ---- desktop hover becomes tap feedback on touch screens ----
    "@media (hover:none){" +
    "html.tt-touch a,html.tt-touch button,html.tt-touch [role=button]{" +
    "-webkit-tap-highlight-color:transparent;" +
    "transition:transform .14s cubic-bezier(.22,1,.36,1),background-color .14s ease,color .14s ease,opacity .14s ease}" +
    "html.tt-touch a:active,html.tt-touch button:active,html.tt-touch [role=button]:active{transform:scale(.97)}" +
    "html.tt-touch [data-testid^=nav]:active{transform:translateX(2px) scale(.99)}" +
    // the workspace navigation bar itself never moves when one of its items is pressed
    "html.tt-touch [data-sidebar]:active{transform:none}" +
    "}";

  var st = d.createElement("style");
  st.id = "tt-mobile-css";
  st.textContent = css;
  (d.head || d.documentElement).appendChild(st);
})();

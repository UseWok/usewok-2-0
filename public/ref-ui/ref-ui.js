/* Reference UI harness.
   The design reference copied from design-reference/shared/ renders inside a .ref-ui container,
   in its own document: the reference CSS and fonts stay byte-identical and cannot affect the app.

   ttRefUi.create({ height, theme, title, styles })  -> handle
   ttRefUi.mount(target, options)                    -> handle (appends a .ref-ui container)
   <div data-ref-ui data-ref-ui-height="640"></div>  -> mounted on load

   handle = { el, frame, doc, body, ready, setTheme(theme), setHeight(height), destroy() } */
(function () {
  var BASE = "/ref-ui/";
  var DEFAULT_HEIGHT = 800;

  function create(options) {
    var o = options || {};
    var el = document.createElement("div");
    el.className = "ref-ui";

    var frame = document.createElement("iframe");
    frame.title = o.title || "Reference UI";
    frame.setAttribute("loading", "lazy");
    frame.style.height = typeof o.height === "number" ? o.height + "px" : "";
    el.appendChild(frame);

    var handle = {
      el: el,
      frame: frame,
      doc: null,
      body: null,
      ready: null,
      setTheme: function (theme) {
        if (!handle.doc) return;
        handle.doc.documentElement.classList.toggle("dark", theme !== "light");
        handle.doc.documentElement.style.colorScheme = theme === "light" ? "light" : "dark";
      },
      setHeight: function (height) {
        frame.style.height = typeof height === "number" ? height + "px" : height === "auto" ? "auto" : "";
        if (height === "auto") fit();
      },
      destroy: function () {
        if (handle._observer) handle._observer.disconnect();
        if (el.parentNode) el.parentNode.removeChild(el);
      }
    };

    function fit() {
      if (!handle.doc) return;
      frame.style.height = handle.doc.documentElement.scrollHeight + "px";
    }

    handle.ready = new Promise(function (resolve) {
      frame.addEventListener("load", function () {
        handle.doc = frame.contentDocument;
        handle.body = handle.doc && handle.doc.body;
        if (!handle.doc) return resolve(handle);
        (o.styles || []).forEach(function (href) {
          var link = handle.doc.createElement("link");
          link.rel = "stylesheet";
          link.href = BASE + href;
          handle.doc.head.appendChild(link);
        });
        handle.setTheme(o.theme);
        if (o.height === "auto") {
          if (window.ResizeObserver) {
            handle._observer = new ResizeObserver(fit);
            handle._observer.observe(handle.doc.documentElement);
          }
          fit();
        }
        resolve(handle);
      });
      frame.src = BASE + "frame.html";
    });

    return handle;
  }

  function mount(target, options) {
    var host = typeof target === "string" ? document.querySelector(target) : target;
    if (!host) return null;
    var handle = create(options);
    host.appendChild(handle.el);
    return handle;
  }

  function autoMount() {
    var nodes = document.querySelectorAll("[data-ref-ui]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].querySelector(":scope > .ref-ui")) continue;
      var height = nodes[i].getAttribute("data-ref-ui-height");
      mount(nodes[i], {
        height: height === "auto" ? "auto" : height ? Number(height) : DEFAULT_HEIGHT,
        theme: nodes[i].getAttribute("data-ref-ui-theme") || undefined
      });
    }
  }

  window.ttRefUi = { create: create, mount: mount, base: BASE };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoMount);
  else autoMount();
})();

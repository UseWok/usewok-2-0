// Speeds up every workspace load and refresh without touching the page itself:
// the saved workspace and its static files are answered from the device instantly,
// then refreshed in the background so the next visit gets any new version.
// Never cached: API calls, sign-in, payments, server functions and dev-server files.
var V = 'uw-sw-10';
var STATIC_EXT = /\.(?:js|css|png|jpe?g|webp|gif|svg|ico|woff2?|ttf)$/i;
var NEVER = /^\/(?:api\/|_serverFn|@|src\/|node_modules\/|auth|login|signup|checkout)/;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('uw-sw-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function store(cache, key, res) {
  if (res && res.ok && res.status === 200 && res.type === 'basic' && !res.redirected) cache.put(key, res.clone());
  return res;
}

// Instant answer from the device, refreshed in the background.
function staleWhileRevalidate(e, key) {
  return caches.open(V).then(function (cache) {
    return cache.match(key).then(function (hit) {
      var net = fetch(e.request).then(function (res) { return store(cache, key, res); });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  });
}

// Admin announcements must stay current: network first, device copy only if the network is slow or down.
function networkFirst(e, key, ms) {
  return caches.open(V).then(function (cache) {
    var net = fetch(e.request).then(function (res) { return store(cache, key, res); });
    var timer = new Promise(function (resolve) { setTimeout(resolve, ms); }).then(function () { return cache.match(key); });
    return Promise.race([net, timer]).then(function (res) { return res || net; }).catch(function () {
      return cache.match(key).then(function (hit) { return hit || net; });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || NEVER.test(url.pathname)) return;
  if (url.pathname === '/workspace' || /^\/(en|fr|es|de|it|pt|nl|zh)\/[\w-]{1,64}$/.test(url.pathname)) {
    // Same saved page for every account (identity is swapped in by tt-account.js), so one copy serves all.
    // Opening it, the onboarding warm-up fetch and the login page prefetch all fill the same copy.
    e.respondWith(staleWhileRevalidate(e, '/workspace'));
    return;
  }
  if (url.pathname === '/uw-site-config.js') { e.respondWith(networkFirst(e, req, 1500)); return; }
  if (url.pathname.indexOf('/ic/') === 0 || STATIC_EXT.test(url.pathname)) e.respondWith(staleWhileRevalidate(e, req));
});

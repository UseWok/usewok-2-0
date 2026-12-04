// Speeds up every workspace load and refresh without touching the page itself:
// the saved workspace and its static files are answered from the device instantly,
// then refreshed in the background so the next visit gets any new version.
// Never cached: API calls, sign-in, payments, server functions and dev-server files.
var V = 'uw-sw-24';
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

function workspaceDoc(req, url) {
  var key = url.origin + url.pathname;
  return caches.open(V).then(function (cache) {
    return cache.match(key).then(function (hit) {
      var tag = hit && hit.headers.get('etag');
      var h = {};
      if (tag) h['if-none-match'] = tag;
      return fetch(url.href, { credentials: 'include', headers: h, redirect: 'manual', cache: 'no-store' }).then(function (res) {
        if (res.status === 304 && hit) return hit;
        if (res.status === 200 && res.type === 'basic' && res.headers.get('etag')) cache.put(key, res.clone());
        else if (res.status !== 304) cache.delete(key);
        return res.status === 304 ? fetch(req) : res;
      });
    });
  }).catch(function () { return fetch(req); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || NEVER.test(url.pathname)) return;
  if (url.pathname === '/workspace' || /^\/(en|fr|es|de|it|pt|nl|zh)\/[\w-]{1,64}$/.test(url.pathname)) {
    // Protected documents always pass the server access checks; the device copy is reused only when
    // the server confirms (304) that code and access are unchanged, so refreshes skip the re-download.
    e.respondWith(workspaceDoc(req, url));
    return;
  }
  if (url.pathname === '/uw-site-config.js') { e.respondWith(networkFirst(e, req, 1500)); return; }
  if (url.pathname.indexOf('/_snapshots/') === 0 || /^\/onboarding(?:-|\.|$)/.test(url.pathname)) return;
  if (url.pathname.indexOf('/ic/') === 0 || STATIC_EXT.test(url.pathname)) e.respondWith(staleWhileRevalidate(e, req));
});

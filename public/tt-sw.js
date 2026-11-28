// Speeds up every workspace load and refresh without touching the page itself:
// the saved workspace and its static files are answered from the device instantly,
// then refreshed in the background so the next visit gets any new version.
// Never cached: API calls, sign-in, payments, server functions and dev-server files.
var V = 'uw-sw-20';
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

function accessHash(req) {
  var c = req.headers.get('cookie') || '';
  var m = /(?:^|;\s*)uw_access=([^;]+)/.exec(c);
  if (!m) return '';
  var h = 2166136261;
  for (var i = 0; i < m[1].length; i++) { h ^= m[1].charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
function workspaceShell(e, req) {
  var hash = accessHash(req);
  var key = hash ? new Request(req.url + '#uw-' + hash) : null;
  return caches.open(V).then(function (cache) {
    var read = key ? cache.match(key) : Promise.resolve(undefined);
    return read.then(function (hit) {
      var net = fetch(req, { redirect: 'manual' }).then(function (res) {
        var ok = res.status === 200 && (res.headers.get('content-type') || '').indexOf('text/html') >= 0;
        if (ok && key) cache.put(key, res.clone());
        else if (key) cache.delete(key);
        if (hit && !ok) {
          self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
            list.forEach(function (c) { c.postMessage({ type: 'uw-auth', status: res.status || 401, location: res.headers.get('location') || '/login' }); });
          });
        }
        return res;
      });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || NEVER.test(url.pathname)) return;
  if (url.pathname === '/workspace' || /^\/(en|fr|es|de|it|pt|nl|zh)\/[\w-]{1,64}$/.test(url.pathname)) {
    // The shell can paint from this device after a real authorized response.
    // Revalidation still hits the server. A revoked session is never kept.
    e.respondWith(workspaceShell(e, req));
    return;
  }
  if (url.pathname === '/uw-site-config.js') { e.respondWith(networkFirst(e, req, 1500)); return; }
  if (url.pathname.indexOf('/_snapshots/') === 0 || /^\/onboarding(?:-|\.|$)/.test(url.pathname)) return;
  if (url.pathname.indexOf('/ic/') === 0 || STATIC_EXT.test(url.pathname)) e.respondWith(staleWhileRevalidate(e, req));
});

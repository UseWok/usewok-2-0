// Retired device cache. Older versions of the site installed this worker and answered scripts, styles and the
// workspace page from the device first, which could keep a visitor on an old version after an update.
// Browsers check this file for changes on every visit; this version deletes every cache it created,
// stops answering requests, unregisters itself and reloads the open tabs once onto the current version.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('uw-sw-') === 0; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: 'window' }); })
      .then(function (tabs) { tabs.forEach(function (t) { try { t.navigate(t.url); } catch (err) { /* tab already gone */ } }); })
  );
});

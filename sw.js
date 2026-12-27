/* Self-retiring service worker for the old GitHub Pages copy of MY LIFE OS 2027.
   Purpose: stop this origin from serving the old cached app, then hand the
   visitor to the new address. It does not touch IndexedDB or any user data. */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try {
      await self.registration.unregister();
    } catch (e) {}
    try {
      var clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} });
    } catch (e) {}
  })());
});

self.addEventListener('fetch', function (event) {
  event.respondWith(fetch(event.request));
});

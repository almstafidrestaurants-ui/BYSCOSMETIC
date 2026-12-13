// Retire the old nested storefront service worker and its cache.
self.addEventListener("install", event => { self.skipWaiting(); });
self.addEventListener("activate", event => {
  event.waitUntil((async () => { await caches.delete("bys-account-access-v8"); await self.clients.claim(); await self.registration.unregister(); })());
});
self.addEventListener("fetch", event => {
  if (event.request.mode === "navigate") event.respondWith(fetch(event.request));
});

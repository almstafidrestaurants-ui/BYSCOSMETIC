// Cache static files and images to make repeat visits faster.
const CACHE_NAME = "bys-control-live-SE2-reports-google42";
const STATIC_FILES = ["./ios-registration.css?v=42","./ios-registration.js?v=42","./bys-environment.js?v=live-SE2","./market-price.js?v=zero-prices1","./welcome-phone.js?v=3rows1","./welcome-start.css?v=3rows1","./stability-admin.html","./stability-admin.css?v=1","./stability-admin.js?v=zero-prices1","./admin.js?v=stability-SE1","./control.html", "./control.css?v=report1", "./control.js?v=reports-google42", "./report-export.js?v=42", "./control-countries.js", "./presentation.js?v=stability-SE1", "./firebase-account.js?v=stability-SE1", "./catalog-products.js?v=control2", "./catalog.js?v=control2", "./script.js?v=reports-google42", "./style.css?v=stability-SE2", "./market.js?v=3rows1","./", "./index.html", "./edit-products.html", "./edit-products.js?v=tracking4", "./edit-products-language.js?v=native-auth1", "./admin.js?v=stability-SE1", "./style.css?v=stability-SE2", "./script.js?v=reports-google42", "./interface-language.js?v=3rows1", "./firebase-account.js?v=stability-SE1", "./catalog-products.js?v=control2", "./images/ui/all-categories.svg", "./catalog.js?v=control2", "./sale-pricing.js?v=3", "./admin.css?v=rose4", "./manifest.webmanifest",
  "./opening.js?v=3", "./market.js?v=3rows1", "./market.css?v=tracking4", "./market-admin.js?v=stability-SE1", "./admin-tracking.js?v=control2", "./tracking.js?v=rose41",
  "./images/banners/bys-home.webp",
  "./images/bys-logo.jpeg",
  "./images/opening/opening-01.webp",
  "./images/opening/opening-02.webp",
  "./images/opening/opening-03.webp",
  "./images/opening/opening-04.webp",
  "./images/opening/opening-05.webp",
  "./images/opening/opening-06.webp",
  "./images/opening/opening-07.webp",
  "./images/opening/opening-08.webp",
  "./images/opening/opening-09.webp",
  "./images/opening/opening-10.webp",
  "./images/categories/bundle.webp",
  "./images/categories/offers.webp",
  "./images/categories/glow-skin.png",
  "./images/categories/bbl-weight-gain.png",
  "./images/categories/hair-nails.png",
  "./images/categories/mens-performance.png",
  "./images/categories/feminine-care-libido.png",
  "./images/categories/flat-tummy-weight-loss-detox.png",
  "./images/categories/vitamins-wellness.png",
  "./images/categories/gym-fitness.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll([...new Set(STATIC_FILES)])));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME && key.startsWith("bys-")).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  if (url.pathname.includes("/images/")) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
      }
      return response;
    })));
    return;
  }
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(() => caches.match(request)));
});

const CACHE_NAME = "payment-app-gcash-payment-info-v7";
const APP_SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/payment-icon-192.png", "./icons/payment-icon-512.png", "./gcash-instapay-qr.png"];
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("payment-app-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/")) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request, {cache:"no-store"});
        const cache = await caches.open(CACHE_NAME); cache.put(request, fresh.clone()); return fresh;
      } catch (error) { return (await caches.match(request)) || (await caches.match("./index.html")); }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request); if (cached) return cached;
    const fresh = await fetch(request); const cache = await caches.open(CACHE_NAME); cache.put(request, fresh.clone()); return fresh;
  })());
});
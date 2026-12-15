const CACHE_NAME = "injetalog-pwa-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) { return key !== CACHE_NAME; })
            .map(function(key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(event) {
  var url = event.request.url;

  // Nunca faz cache das requisições ao Google Apps Script / Google Sheets
  if (url.includes("script.google.com") || url.includes("script.googleusercontent.com")) {
    return;
  }

  // Estratégia Network-First com fallback para Cache (mantém o app sempre atualizado)
  event.respondWith(
    fetch(event.request)
      .then(function(networkResponse) {
        if (event.request.method === "GET" && networkResponse && networkResponse.status === 200) {
          var responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(function() {
        return caches.match(event.request);
      })
  );
});

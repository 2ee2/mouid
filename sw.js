const CACHE_NAME = "awael-iraq-v2027-2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./login.html",
  "./platform.html",
  "./enroll.html",
  "./lab.html",
  "./library.html",
  "./results.html",
  "./bookstores.html",
  "./privacy.html",
  "./css/style.css",
  "./css/pages.css",
  "./css/theme-v2.css",
  "./css/platform.css",
  "./js/site-data.js",
  "./js/nav-v2.js",
  "./js/student-auth.js",
  "./js/einstein-engine.js",
  "./js/student-platform.js",
  "./assets/icon.svg",
  "./assets/iraq-flag.svg",
  "./manifest.webmanifest"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS).catch(function () {});
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isDocOrData = event.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith(".json");
  if (isDocOrData) {
    event.respondWith(
      fetch(event.request).then(function (res) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(event.request, clone); });
        return res;
      }).catch(function () {
        return caches.match(event.request).then(function (r) { return r || caches.match("./index.html"); });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      const net = fetch(event.request).then(function (res) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(event.request, clone); });
        return res;
      }).catch(function () { return cached; });
      return cached || net;
    })
  );
});

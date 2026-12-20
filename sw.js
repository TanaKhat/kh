// Saves every page and font on first visit so the site works with no connection.
// Bump VERSION after changing any file so phones pick up the new copy.
const VERSION = "khmer-v2";
const FILES = [
  "./", "index.html", "flashcards.html", "vowels.html", "consonants.html",
  "fonts.css", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "fonts/kantumruy-pro-khmer-400-normal.woff2", "fonts/kantumruy-pro-khmer-600-normal.woff2", "fonts/kantumruy-pro-khmer-700-normal.woff2",
  "fonts/kantumruy-pro-latin-400-normal.woff2", "fonts/kantumruy-pro-latin-600-normal.woff2", "fonts/kantumruy-pro-latin-700-normal.woff2",
  "fonts/noto-sans-khmer-khmer-400-normal.woff2", "fonts/noto-sans-khmer-khmer-600-normal.woff2",
  "fonts/noto-sans-khmer-latin-400-normal.woff2", "fonts/noto-sans-khmer-latin-600-normal.woff2"
];
self.addEventListener("install", e => {
  // Save each file on its own, so one missing file doesn't stop the rest.
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates show up when online), saved copy when offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match("index.html")))
  );
});

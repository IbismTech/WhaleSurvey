// Offline cache for Whale Survey. Bump VERSION whenever you change any file.
const VERSION = "whale-v0.5";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "bg.jpg"];
const RUNTIME = "whale-runtime";   // map library + map tiles, kept across versions
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== RUNTIME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "unpkg.com" || url.hostname.endsWith("tile.openstreetmap.org")) {
    // cache-first, store anything fetched so areas viewed with signal work offline later
    e.respondWith(caches.open(RUNTIME).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }))));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req)));
});

// Offline shell: the app itself is cached; plans come from GitHub (and a local copy).
const CACHE = "backplan-v2";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const isAsset = url.pathname.includes("/assets/");
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isAsset) {
      const hit = await cache.match(e.request);
      if (hit) return hit;
    }
    try {
      // the page itself always checks for a newer build (assets are named by content, so they can be cached)
      const r = await fetch(e.request, isAsset ? undefined : { cache: "no-cache" });
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch {
      return (await cache.match(e.request)) || (await cache.match("./")) || Response.error();
    }
  })());
});

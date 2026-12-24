/* Offline engine for "Maths with Armaan Sir".
 * Everything the student needs — pages, lesson HTML, JS chunks, KaTeX fonts, icons — is
 * stored on the device, so the installed app keeps working with no internet at all.
 */
const CACHE = "armaan-v1";

// Pages stored the moment the app is installed.
const PAGES = [
  "/",
  "/chapter/triangles",
  "/chapter/triangles?tab=lab",
  "/chapter/triangles?tab=qa",
  "/chapter/fractions",
  "/chapter/fractions?tab=lab",
  "/chapter/fractions?tab=qa",
  "/chapter/data",
  "/chapter/data?tab=lab",
  "/chapter/data?tab=qa",
  "/tutor",
  "/bank",
  "/mock",
  "/cheatsheet",
  "/planner",
  "/resources",
  "/download",
  "/share",
  "/manifest.webmanifest",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // addAll would abort on one bad page, so store each one separately.
      await Promise.allSettled(PAGES.map((u) => cache.add(u)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

// Next's router asks for the same page with a changing `_rsc=...` token. Strip it,
// otherwise offline taps on links would miss the cache and throw.
const cacheKey = (href) => {
  const u = new URL(href);
  u.searchParams.delete("_rsc");
  return u.toString();
};

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only plain GETs of this app are cached. Server calls (progress, tutor) go straight out,
  // and the app saves them locally when there is no network.
  if (
    req.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  )
    return;

  const key = cacheKey(req.url);
  const isPage = req.mode === "navigate" || req.destination === "document";

  if (isPage) {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          const cache = await caches.open(CACHE);
          cache.put(key, fresh.clone());
          return fresh;
        } catch {
          const cache = await caches.open(CACHE);
          // A page saved with other query flags (like ?tab=lab) is still the right document.
          const byPath =
            (await cache.match(url.pathname)) ||
            (await cache.match(url.pathname + "?tab=lab")) ||
            (await cache.match(url.pathname + "?tab=qa"));
          return (
            (await cache.match(key)) ||
            byPath ||
            (await cache.match("/")) ||
            (await cache.match("/offline.html")) ||
            new Response("Offline", {
              status: 503,
              headers: { "Content-Type": "text/plain" },
            })
          );
        }
      })(),
    );
    return;
  }

  // Styles, scripts, fonts and router payloads: serve from the device at once, refresh in the background.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(key);
      const network = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(key, res.clone());
          return res;
        })
        .catch(() => undefined);
      return hit ?? (await network) ?? Response.error();
    })(),
  );
});

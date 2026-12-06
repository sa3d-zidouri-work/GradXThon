// The service worker: keeps the journey working at the stadium, where the mobile network
// chokes when thousands of phones share it. Pages come from the network first and fall back
// to the saved copy; built files (they never change once built) come from the saved copy
// first; pictures, fonts and media come from the saved copy and refresh in the background.
// Feature 30 (offline-ready installable web app). Owner: stream 4 (moments, sharing and offline).

const CACHE_NAME = "gradxthon-journey-v1";
const APP_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon.svg",
];
/** On a choked network, wait this long for a fresh page before showing the saved one. */
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => names.filter((name) => name !== CACHE_NAME))
      .then((oldNames) => Promise.all(oldNames.map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

// The page sends the files it loaded before this worker took over, so the very first visit
// is saved for offline too.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "save-for-offline") return;
  const urls = event.data.urls.filter(isSameOrigin);
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => saveMissing(cache, urls)));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !isSameOrigin(request.url)) return;
  const url = new URL(request.url);
  // The helper's answers, partial video requests and page data requests always go live.
  if (url.pathname.startsWith("/api/") || request.headers.has("range")) return;
  if (request.headers.has("rsc") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(event, request));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});

function isSameOrigin(url) {
  return new URL(url, self.location.href).origin === self.location.origin;
}

async function saveMissing(cache, urls) {
  for (const url of urls) {
    if (!(await cache.match(url))) await cache.add(url).catch(() => undefined);
  }
}

function waitFor(milliseconds) {
  return new Promise((resolve) => setTimeout(() => resolve(null), milliseconds));
}

async function networkFirst(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const fresh = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  });
  event.waitUntil(fresh.catch(() => undefined));
  const saved = async () =>
    (await cache.match(request, { ignoreSearch: true })) ?? (await cache.match("/"));
  try {
    const firstAnswer = await Promise.race([fresh, waitFor(NETWORK_TIMEOUT_MS)]);
    return firstAnswer ?? (await saved()) ?? (await fresh);
  } catch {
    return (await saved()) ?? Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const saved = await cache.match(request);
  const fresh = fetch(request).then((response) => {
    if (response.status === 200) cache.put(request, response.clone());
    return response;
  });
  if (!saved) return fresh;
  event.waitUntil(fresh.catch(() => undefined));
  return saved;
}

// Registers the service worker (public/sw.js) and hands it the files this page already
// loaded, so the first visit works offline too. Feature 30 (offline-ready installable app).
// Owner: stream 4 (moments, sharing and offline).

export async function registerServiceWorker(): Promise<void> {
  const registration = await navigator.serviceWorker.register("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
  await navigator.serviceWorker.ready;
  const loadedFiles = performance
    .getEntriesByType("resource")
    .map((entry) => entry.name)
    .filter((url) => url.startsWith(location.origin));
  registration.active?.postMessage({ type: "save-for-offline", urls: loadedFiles });
}

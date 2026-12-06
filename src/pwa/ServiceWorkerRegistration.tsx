// Turns on offline mode once per visit: registers the service worker, keeps the browser's
// install offer for the install button, and shows the offline notice. Mounted in the layout.
// Feature 30 (offline-ready installable web app). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect } from "react";
import { listenForInstallOffer } from "./install-prompt";
import { OfflineNotice } from "./OfflineNotice";
import { registerServiceWorker } from "./register-service-worker";

export function ServiceWorkerRegistration() {
  useEffect(() => listenForInstallOffer(), []);

  useEffect(() => {
    // In development the worker would serve stale files while you edit, so it stays off.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    registerServiceWorker().catch((error) => console.warn("Offline mode is off:", error));
  }, []);

  return <OfflineNotice />;
}

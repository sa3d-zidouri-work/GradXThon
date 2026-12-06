// Keeps the browser's "install this app" offer so a button can show it later, and knows
// whether the app already runs installed. Feature 30 (offline-ready installable web app).
// Owner: stream 4 (moments, sharing and offline).
import { useSyncExternalStore } from "react";

/** Chrome's install offer; not yet in the TypeScript DOM types. */
interface InstallOffer extends Event {
  prompt: () => Promise<void>;
}

let savedOffer: InstallOffer | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

/** Starts listening for the offer; returns a function that stops listening. */
export function listenForInstallOffer(): () => void {
  const keepOffer = (event: Event) => {
    event.preventDefault(); // show our own button instead of the browser's banner
    savedOffer = event as InstallOffer;
    notify();
  };
  const forgetOffer = () => {
    savedOffer = null;
    notify();
  };
  window.addEventListener("beforeinstallprompt", keepOffer);
  window.addEventListener("appinstalled", forgetOffer);
  return () => {
    window.removeEventListener("beforeinstallprompt", keepOffer);
    window.removeEventListener("appinstalled", forgetOffer);
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True when the browser has offered to install the app (Android Chrome, desktop Chrome). */
export function useCanInstall(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => savedOffer !== null,
    () => false,
  );
}

export async function showInstallOffer(): Promise<void> {
  if (!savedOffer) return;
  await savedOffer.prompt();
  savedOffer = null;
  notify();
}

export function isRunningInstalled(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches;
}

export function isIosSafari(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

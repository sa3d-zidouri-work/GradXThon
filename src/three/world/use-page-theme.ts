// Which theme the page is in, read from the data-theme attribute ("light" or "dark") that the
// theme switch writes on <html> before the first paint. The 3D follows it: light mode shows
// the venue in daylight, dark mode the ceremony night. A page without the attribute keeps the
// night look. Feature 44 (living clock). Owner: stream 5 (3D stadium and world).
"use client";

import { useSyncExternalStore } from "react";

export type PageTheme = "light" | "dark";

function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function readTheme(): PageTheme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function usePageTheme(): PageTheme {
  return useSyncExternalStore(subscribeToTheme, readTheme, () => "dark");
}

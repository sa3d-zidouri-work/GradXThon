// The graduate's choice to turn celebration sound and vibration on or off, saved on the
// phone. Feature 35 (sound and haptics). Owner: stream 4 (moments, sharing and offline).
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "gradxthon-sound";
const listeners = new Set<() => void>();

export function isSoundOn(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== "off";
}

export function setSoundOn(isOn: boolean): void {
  localStorage.setItem(STORAGE_KEY, isOn ? "on" : "off");
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSoundOn(): boolean {
  return useSyncExternalStore(subscribe, isSoundOn, () => true);
}

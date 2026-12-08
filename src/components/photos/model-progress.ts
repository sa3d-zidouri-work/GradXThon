// How far the face model has loaded, shared by every part of the photos pages: the loader
// writes it, and useModelProgress() lets a progress bar follow it.
// Feature: find all your photos (visible model loading). Owner: stream 11 (find my photos).
"use client";

import { useSyncExternalStore } from "react";

export interface ModelProgress {
  status: "idle" | "downloading" | "ready" | "failed";
  /** From 0 to 1 while downloading. */
  fraction: number;
}

const IDLE: ModelProgress = { status: "idle", fraction: 0 };
let current = IDLE;
const listeners = new Set<() => void>();

export function setModelProgress(next: ModelProgress) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useModelProgress(): ModelProgress {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => IDLE,
  );
}

// The graduate's snapshots, kept in step across every screen that shows them (the station
// card, the album and the class wall). Empty while the page hydrates and until the device
// store has been read. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useSyncExternalStore } from "react";
import { currentSnapshots, subscribeToSnapshots } from "@/station-photos/snapshot-library";
import type { MySnapshot } from "@/station-photos/types";

const none: MySnapshot[] = [];

export function useMySnapshots(): MySnapshot[] {
  return useSyncExternalStore(subscribeToSnapshots, currentSnapshots, () => none);
}

export function useMySnapshot(stationId: string): MySnapshot | null {
  return useMySnapshots().find((snapshot) => snapshot.stationId === stationId) ?? null;
}

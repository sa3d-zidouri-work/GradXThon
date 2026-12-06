// What changed since the graduate last looked: keeps a copy of each station as last seen on
// this phone, asks the engine what differs from today's data, and forgets a change once the
// graduate has read it. Feature 48 (updated badges). Owner: stream 3 (app shell and cards).
"use client";

import { useEffect, useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Station } from "@/contracts/domain";
import type { DataChange } from "@/contracts/engine";
import { diffStations } from "@/engine";

interface SeenStationsState {
  /** Station id -> the station as the graduate last saw it; null before the first visit. */
  seen: Record<string, Station> | null;
  rememberAll: (stations: Station[]) => void;
  rememberOne: (station: Station) => void;
}

const useSeenStations = create<SeenStationsState>()(
  persist(
    (set) => ({
      seen: null,
      rememberAll: (stations) =>
        set({ seen: Object.fromEntries(stations.map((station) => [station.id, station])) }),
      rememberOne: (station) =>
        set((state) => ({ seen: { ...state.seen, [station.id]: station } })),
    }),
    { name: "gradxthon-seen-stations", version: 1 },
  ),
);

export interface StationChanges {
  changesByStation: Map<string, DataChange[]>;
  markSeen: (stationId: string) => void;
}

export function useStationChanges(stations: Station[]): StationChanges {
  const seen = useSeenStations((state) => state.seen);
  const rememberAll = useSeenStations((state) => state.rememberAll);
  const rememberOne = useSeenStations((state) => state.rememberOne);

  // First visit: today's data is what the graduate has seen, so nothing is "new" yet.
  useEffect(() => {
    if (seen === null) rememberAll(stations);
  }, [seen, stations, rememberAll]);

  const changesByStation = useMemo(() => {
    const grouped = new Map<string, DataChange[]>();
    if (seen === null) return grouped;
    for (const change of diffStations(Object.values(seen), stations)) {
      grouped.set(change.stationId, [...(grouped.get(change.stationId) ?? []), change]);
    }
    return grouped;
  }, [seen, stations]);

  function markSeen(stationId: string) {
    const station = stations.find((candidate) => candidate.id === stationId);
    if (station) rememberOne(station);
  }

  return { changesByStation, markSeen };
}

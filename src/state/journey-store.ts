// Shared app state, saved on the phone: the profile (asked once), the time machine,
// easy-read mode and a manual device tier. Owner: integration (streams read it freely).
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";

interface JourneyState {
  profile: Profile | null;
  /** When set, the whole app behaves as if it were this moment (the time machine). */
  simulatedNow: number | null;
  /** The station the graduate is looking at; null means today's station. */
  selectedStationId: string | null;
  easyRead: boolean;
  /** Lets a person force a lighter mode; null means detect automatically. */
  tierOverride: DeviceTier | null;
  setProfile: (profile: Profile | null) => void;
  setSimulatedNow: (moment: number | null) => void;
  selectStation: (stationId: string | null) => void;
  setEasyRead: (easyRead: boolean) => void;
  setTierOverride: (tier: DeviceTier | null) => void;
}

export const useJourneyStore = create<JourneyState>()(
  persist(
    (set) => ({
      profile: null,
      simulatedNow: null,
      selectedStationId: null,
      easyRead: false,
      tierOverride: null,
      setProfile: (profile) => set({ profile, selectedStationId: null }),
      setSimulatedNow: (simulatedNow) => set({ simulatedNow, selectedStationId: null }),
      selectStation: (selectedStationId) => set({ selectedStationId }),
      setEasyRead: (easyRead) => set({ easyRead }),
      setTierOverride: (tierOverride) => set({ tierOverride }),
    }),
    { name: "gradxthon-journey", version: 1 },
  ),
);

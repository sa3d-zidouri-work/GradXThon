// Shared app state, saved on the phone: the profile (asked once), the time machine, the open
// station, the stations the graduate has finished, easy-read mode, a manual device tier and the
// light or dark look. Owner: integration (streams read it freely).
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { defaultTheme, journeyStorageKey, type Theme } from "@/lib/theme";

/** The sheets the bottom bar opens over the journey. */
export type JourneySheet = "maps" | "family" | "helper" | "tour";

interface JourneyState {
  profile: Profile | null;
  /** When set, the whole app behaves as if it were this moment (the time machine). */
  simulatedNow: number | null;
  /** The station the graduate is looking at; null means today's station. */
  selectedStationId: string | null;
  /** On phones: true while a station page is open over the journey list. */
  stationOpen: boolean;
  /** Stations the graduate marked as done with "أنهيت هذه المحطة". */
  completedIds: string[];
  /** The sheet open over the journey, if any (not saved). */
  sheet: JourneySheet | null;
  easyRead: boolean;
  /** Lets a person force a lighter mode; null means detect automatically. */
  tierOverride: DeviceTier | null;
  /** Light (the default) or dark, ceremony night. */
  theme: Theme;
  setProfile: (profile: Profile | null) => void;
  setSimulatedNow: (moment: number | null) => void;
  /** Opens a station's page; null goes back to the journey list on today's station. */
  selectStation: (stationId: string | null) => void;
  closeStation: () => void;
  completeStation: (stationId: string) => void;
  openSheet: (sheet: JourneySheet | null) => void;
  setEasyRead: (easyRead: boolean) => void;
  setTierOverride: (tier: DeviceTier | null) => void;
  setTheme: (theme: Theme) => void;
}

export const useJourneyStore = create<JourneyState>()(
  persist(
    (set) => ({
      profile: null,
      simulatedNow: null,
      selectedStationId: null,
      stationOpen: false,
      completedIds: [],
      sheet: null,
      easyRead: false,
      tierOverride: null,
      theme: defaultTheme,
      setProfile: (profile) => set({ profile, selectedStationId: null, stationOpen: false }),
      setSimulatedNow: (simulatedNow) => set({ simulatedNow, selectedStationId: null }),
      selectStation: (selectedStationId) =>
        set({ selectedStationId, stationOpen: selectedStationId !== null }),
      closeStation: () => set({ stationOpen: false }),
      completeStation: (stationId) =>
        set((state) => ({
          completedIds: state.completedIds.includes(stationId)
            ? state.completedIds
            : [...state.completedIds, stationId],
        })),
      openSheet: (sheet) => set({ sheet }),
      setEasyRead: (easyRead) => set({ easyRead }),
      setTierOverride: (tierOverride) => set({ tierOverride }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      // Version 1 saves without a theme load with the default look, light.
      name: journeyStorageKey,
      version: 1,
      partialize: ({ profile, simulatedNow, completedIds, easyRead, tierOverride, theme }) => ({
        profile,
        simulatedNow,
        completedIds,
        easyRead,
        tierOverride,
        theme,
      }),
    },
  ),
);

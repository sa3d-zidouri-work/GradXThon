// Shared app state, saved on the phone: the profile (asked once), the time machine, the open
// station, the stations the graduate has finished, easy-read mode, a manual device tier, the
// language and the light or dark look. Owner: integration (streams read it freely).
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { defaultLanguage, type Language } from "@/i18n/language";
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
  /** Arabic (the default) or English. */
  language: Language;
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
  setLanguage: (language: Language) => void;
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
      language: defaultLanguage,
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
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      // Older saves without a theme or language load with the defaults: light and Arabic.
      name: journeyStorageKey,
      version: 2,
      migrate: (saved) => ({ language: defaultLanguage, ...(saved as object) }) as JourneyState,
      partialize: (state) => ({
        profile: state.profile,
        simulatedNow: state.simulatedNow,
        completedIds: state.completedIds,
        easyRead: state.easyRead,
        tierOverride: state.tierOverride,
        language: state.language,
        theme: state.theme,
      }),
    },
  ),
);

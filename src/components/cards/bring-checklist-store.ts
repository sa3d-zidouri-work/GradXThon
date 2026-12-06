// What the graduate has ticked off on each station's "bring" list, saved on the phone so it is
// still ticked tomorrow. Feature 41. Owner: stream 3 (app shell and cards).
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface BringChecklistState {
  /** Station id -> the items already packed. */
  packed: Record<string, string[]>;
  toggleItem: (stationId: string, item: string) => void;
}

export const useBringChecklist = create<BringChecklistState>()(
  persist(
    (set) => ({
      packed: {},
      toggleItem: (stationId, item) =>
        set((state) => {
          const current = state.packed[stationId] ?? [];
          const next = current.includes(item)
            ? current.filter((packedItem) => packedItem !== item)
            : [...current, item];
          return { packed: { ...state.packed, [stationId]: next } };
        }),
    }),
    { name: "gradxthon-bring-checklist", version: 1 },
  ),
);

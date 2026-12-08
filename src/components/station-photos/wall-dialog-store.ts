// Whether the class wall is open, and on which station, so a station card and the album at the
// journey's end can both open it. Also the posts the graduate congratulated, saved on the
// phone. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WallDialogState {
  isOpen: boolean;
  /** The station the wall shows; null shows every station. */
  stationId: string | null;
  openWall: (stationId: string | null) => void;
  pickStation: (stationId: string | null) => void;
  closeWall: () => void;
}

export const useWallDialog = create<WallDialogState>()((set) => ({
  isOpen: false,
  stationId: null,
  openWall: (stationId) => set({ isOpen: true, stationId }),
  pickStation: (stationId) => set({ stationId }),
  closeWall: () => set({ isOpen: false }),
}));

interface CheersState {
  cheeredIds: string[];
  toggleCheer: (postId: string) => void;
}

export const useCheers = create<CheersState>()(
  persist(
    (set) => ({
      cheeredIds: [],
      toggleCheer: (postId) =>
        set((state) => ({
          cheeredIds: state.cheeredIds.includes(postId)
            ? state.cheeredIds.filter((id) => id !== postId)
            : [...state.cheeredIds, postId],
        })),
    }),
    { name: "gradxthon-wall-cheers" },
  ),
);

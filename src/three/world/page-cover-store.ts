// Full-screen 3D shows (the opening, the seat look) cover the page. While one is open, every
// other 3D canvas under it stops drawing, so the device spends its power on the show alone.
// Feature 28 (smooth on every device). Owner: stream 5 (3D stadium and world).
import { create } from "zustand";

interface PageCoverState {
  /** How many full-screen shows are open right now. */
  covers: number;
  cover: () => void;
  uncover: () => void;
}

export const usePageCover = create<PageCoverState>()((set) => ({
  covers: 0,
  cover: () => set((state) => ({ covers: state.covers + 1 })),
  uncover: () => set((state) => ({ covers: Math.max(0, state.covers - 1) })),
}));

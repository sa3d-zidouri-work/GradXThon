// Lets a button outside the chapter band ask for a station's chapter to play again: the small
// "watch the scene" button in the station card's header. Not saved; a request lives only while
// the page is open. Feature 33. Owner: stream 8 (chapters and card objects).
import { create } from "zustand";

interface ChapterReplay {
  /** The station whose chapter was last asked for, and how many asks so far. */
  request: { stationId: string; count: number } | null;
  askReplay: (stationId: string) => void;
}

export const useChapterReplay = create<ChapterReplay>()((set) => ({
  request: null,
  askReplay: (stationId) =>
    set((state) => ({ request: { stationId, count: (state.request?.count ?? 0) + 1 } })),
}));

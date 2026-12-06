// Remembers, on the phone, which chapters (and the opening) have already played, so each
// plays once by itself. Features 33 and 34. Owner: stream 8 (chapters and card objects).
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ChapterMemory {
  seenIds: string[];
  markSeen: (chapterId: string) => void;
}

export const useChapterMemory = create<ChapterMemory>()(
  persist(
    (set) => ({
      seenIds: [],
      markSeen: (chapterId) =>
        set((memory) =>
          memory.seenIds.includes(chapterId) ? memory : { seenIds: [...memory.seenIds, chapterId] },
        ),
    }),
    { name: "gradxthon-chapters", version: 1 },
  ),
);

/** Read once, outside React's render cycle, when a chapter decides how to start. */
export function hasSeenChapter(chapterId: string): boolean {
  return useChapterMemory.getState().seenIds.includes(chapterId);
}

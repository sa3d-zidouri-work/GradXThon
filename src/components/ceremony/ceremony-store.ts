// Whether "ليلة الحفل" is open, on which chapter, and whether the graduate is sitting in their
// own chair. Any page can open it at a chapter (the seating station opens it on the seat).
// Owner: stream 3 (app shell and cards).
import { create } from "zustand";
import type { ChapterId } from "./ceremony-chapters";

interface CeremonyState {
  open: boolean;
  /** The chapter to open on; the overlay keeps its own index once open. */
  startAt: ChapterId;
  openAt(chapter?: ChapterId): void;
  close(): void;
}

export const useCeremony = create<CeremonyState>()((set) => ({
  open: false,
  startAt: "stadium",
  openAt: (chapter = "stadium") => set({ open: true, startAt: chapter }),
  close: () => set({ open: false }),
}));

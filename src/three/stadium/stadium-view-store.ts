// What the seating station is showing right now, shared by the 3D scene and the panel under
// the card: the camera view (overview, a seat view or the family's view) and whether the
// screens preview the graduate's name. Not saved: a fresh visit opens on the overview.
// Features 12, 13 and 45. Owner: stream 5 (3D stadium and world).
import { create } from "zustand";
import type { CameraShot } from "@/contracts/scene";

/** Where the current seat view looks from, for the caption under it. */
export type SeatViewPlace =
  | { kind: "chair"; blockId: string; row: number; number: number; isYours: boolean }
  | { kind: "stand" }
  | { kind: "family" };

interface StadiumViewState {
  /** null = the station's own overview shot. */
  view: CameraShot | null;
  place: SeatViewPlace | null;
  namePreview: boolean;
  showView: (view: CameraShot, place: SeatViewPlace) => void;
  showOverview: () => void;
  setNamePreview: (namePreview: boolean) => void;
}

export const useStadiumView = create<StadiumViewState>()((set) => ({
  view: null,
  place: null,
  namePreview: false,
  showView: (view, place) => set({ view, place }),
  showOverview: () => set({ view: null, place: null }),
  setNamePreview: (namePreview) => set({ namePreview }),
}));

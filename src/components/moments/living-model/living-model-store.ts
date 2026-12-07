// Whether the stadium model is apart or together, and since when, shared by the button and
// every part of the stadium. Not saved: a fresh visit shows the stadium whole.
// Part of "the stadium as a living model". Owner: stream 4 (moments, sharing and offline).
import { create } from "zustand";

interface LivingModelState {
  isApart: boolean;
  /** When the model was last asked to come apart or together (performance.now ms). */
  changedAt: number;
  setApart: (isApart: boolean) => void;
}

export const useLivingModel = create<LivingModelState>()((set) => ({
  isApart: false,
  changedAt: Number.NEGATIVE_INFINITY,
  setApart: (isApart) => set({ isApart, changedAt: performance.now() }),
}));

// Which demo-mode screen is up: the team title, the phone QR step or the closing "what makes
// it different" screen. The judge tour and its panel open them; DemoScreens draws them.
// Organizers' pitch order. Owner: integration (demo).
import { create } from "zustand";

export type DemoScreen = "team" | "phone" | "unique";

interface DemoScreenState {
  screen: DemoScreen | null;
  show: (screen: DemoScreen) => void;
  close: () => void;
}

export const useDemoScreen = create<DemoScreenState>((set) => ({
  screen: null,
  show: (screen) => set({ screen }),
  close: () => set({ screen: null }),
}));

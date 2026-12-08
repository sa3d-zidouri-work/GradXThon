// Which college block the mouse is over in the seating station's stadium, and where on the
// screen, shared by the 3D outline around the block and the label beside the pointer.
// Mouse only: on touch a tap goes straight to the seat view. Not saved.
// Features 11 and 12 (pick a seat area, then dive to its view). Owner: stream 5.
import { create } from "zustand";

export interface BlockHover {
  blockId: string;
  /** The pointer, as a share of the canvas: 0 at the left or top edge, 1 at the other. */
  x: number;
  y: number;
}

interface BlockHoverState {
  hover: BlockHover | null;
  setHover: (hover: BlockHover | null) => void;
}

export const useBlockHover = create<BlockHoverState>()((set) => ({
  hover: null,
  setHover: (hover) => set({ hover }),
}));

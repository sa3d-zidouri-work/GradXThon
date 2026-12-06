// Inside the 3D canvas: after the camera moves each frame, tells the label board where every
// campus name tag now shows on screen. Feature 16. Owner: stream 7 (campus, buses and exit).
"use client";

import { useFrame } from "@react-three/fiber";
import type { LabelBoard } from "./label-board";

export function LabelTracker({ board }: { board: LabelBoard }) {
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    board.place(camera, size.width, size.height);
  });
  return null;
}

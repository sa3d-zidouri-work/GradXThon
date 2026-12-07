// The stage as the walkers feel it: inside its footprint (data/seating-layout.json) they
// climb a short flight of steps onto the deck as the march passes over it.
// Feature 10. Owner: stream 6 (procession and figures).
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { processionLook } from "./procession-look";

/** Height of the ground under the walkers at (x, z): the deck on the stage, 0 elsewhere. */
export function createStageDeck(
  stage: SeatingLayoutFile["stage"],
): (x: number, z: number) => number {
  const [centerX, centerZ] = stage.center;
  const { stageDeckHeight, stageStepsLength } = processionLook;
  return (x, z) => {
    const insideAlongX = stage.depth / 2 - Math.abs(x - centerX);
    const insideAlongZ = stage.width / 2 - Math.abs(z - centerZ);
    const inside = Math.min(insideAlongX, insideAlongZ);
    if (inside <= 0) return 0;
    return stageDeckHeight * Math.min(1, inside / stageStepsLength);
  };
}

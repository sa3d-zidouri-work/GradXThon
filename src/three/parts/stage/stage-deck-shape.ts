// The stage deck as a part: the raised platform with its dark skirt, LED lips along the front,
// three front stairs, a carpet runner to the lectern, the lectern itself and a row of guest
// chairs at the back. Stage frame: origin at the stage center on the ground, +x toward the
// graduates, z across the stage. Sizes come from data/seating-layout.json's stage.
// Detailed 3D landmark parts (features 11, 17). Owner: landmark parts (src/three/parts).
import type { BufferGeometry } from "three";
import { box, type Triple, weldByMaterial } from "../part-kit";

export const deckHeight = 1.5;

/** Where the lectern stands, for the crest and anything that faces it. */
export function lecternSpot(depth: number): Triple {
  return [depth / 2 - 3, deckHeight, 0];
}

/** Five steps down from the deck's front edge; `cover` > 0 draws a runner over them. */
function stairs(frontX: number, centerZ: number, width: number, cover = 0): BufferGeometry[] {
  const steps = 5;
  const rise = deckHeight / steps;
  return Array.from({ length: steps }, (_, step) => {
    const height = rise * (steps - step) + cover;
    const tread = 0.45 + cover;
    return box([tread, height, width], [frontX + 0.45 * step + tread / 2, height / 2, centerZ]);
  });
}

function guestChairs(depth: number, width: number) {
  const seats: BufferGeometry[] = [];
  const count = 14;
  const x = -depth / 2 + 3.2;
  for (let index = 0; index < count; index++) {
    const z = ((index - (count - 1) / 2) * (width * 0.6)) / count;
    seats.push(box([0.6, 0.12, 0.6], [x, deckHeight + 0.5, z]));
    seats.push(box([0.12, 0.8, 0.6], [x - 0.3, deckHeight + 0.9, z]));
    seats.push(box([0.5, 0.45, 0.5], [x, deckHeight + 0.22, z]));
  }
  return seats;
}

export function stageDeckShape(depth: number, width: number) {
  const deckWidth = width * 0.9;
  const frontX = depth / 2;
  const [lecternX] = lecternSpot(depth);
  return weldByMaterial({
    deck: [
      box([depth, 0.12, deckWidth], [0, deckHeight - 0.06, 0]),
      ...stairs(frontX, 0, 7),
      ...stairs(frontX, deckWidth / 2 - 3, 4),
      ...stairs(frontX, -deckWidth / 2 + 3, 4),
    ],
    skirt: [
      box([depth - 0.1, deckHeight - 0.12, deckWidth - 0.1], [0, (deckHeight - 0.12) / 2, 0]),
    ],
    lip: [
      box([0.06, 0.1, deckWidth], [frontX + 0.03, deckHeight - 0.05, 0]),
      box([0.06, 0.08, deckWidth], [frontX + 0.03, 0.08, 0]),
      ...[-1, 1].map((side) =>
        box([depth, 0.1, 0.06], [0, deckHeight - 0.05, side * (deckWidth / 2 + 0.03)]),
      ),
    ],
    carpet: [
      box(
        [frontX - lecternX + 2.6, 0.03, 2.4],
        [(frontX + lecternX) / 2 + 1.3, deckHeight + 0.015, 0],
      ),
      ...stairs(frontX, 0, 2.4, 0.02),
    ],
    lectern: [
      box([0.8, 1.15, 1.3], [lecternX, deckHeight + 0.58, 0]),
      box([1.0, 0.08, 1.5], [lecternX, deckHeight + 1.19, 0]),
    ],
    chairs: guestChairs(depth, width),
  });
}

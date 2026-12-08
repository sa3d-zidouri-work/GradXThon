// How each graduate gets from the chair to the line-up point without walking through other
// chairs: a step forward into the legroom (every chair faces the stage, -x), sideways along
// the chairs to the nearest aisle between chair bands, along that aisle past the last chairs
// on the line-up side, then across the open field to the start of the route. The chairs and aisles are the organizers'
// CAD seating plan (data/seating-layout.json); the aisles are the gaps between its bands.
// Plain math, no 3D objects. Feature 10. Owner: stream 6 (procession and figures).
import type { GroundPoint } from "@/contracts/data-files";
import { seatGroundPoint, type SeatBlock } from "./seat-position";

/** Half a chair's width plus room to pass it, in meters. */
const chairHalfWidth = 0.35;
/** Past the outermost band, the aisle runs this far from its chairs. */
const outerAisleGap = 1;
/** How far past the last chair the aisle walk ends before crossing the open field. */
const pastLastChair = 1.5;

function everyChair(blocks: SeatBlock[]): GroundPoint[] {
  return blocks.flatMap((block) =>
    Array.from({ length: block.rows * block.seatsPerRow }, (_, index) =>
      seatGroundPoint(block, Math.floor(index / block.seatsPerRow) + 1, (index % block.seatsPerRow) + 1),
    ),
  );
}

/** The z-ranges taken by chairs, merged and sorted; the gaps between them are aisles. */
function chairBands(chairs: GroundPoint[]): [number, number][] {
  const taken = chairs.map(([, z]): [number, number] => [z - chairHalfWidth, z + chairHalfWidth]);
  taken.sort((a, b) => a[0] - b[0]);
  const bands: [number, number][] = [];
  for (const range of taken) {
    const last = bands.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else bands.push([...range]);
  }
  return bands;
}

/** The middle of the aisle nearest to `z`, leaning toward the line-up point on a tie. */
function nearestAisle(bands: [number, number][], z: number, towardZ: number): number {
  const index = bands.findIndex(([from, to]) => z >= from && z <= to);
  if (index < 0) return z;
  const below = index > 0 ? (bands[index - 1][1] + bands[index][0]) / 2 : bands[index][0] - outerAisleGap;
  const above =
    index < bands.length - 1 ? (bands[index][1] + bands[index + 1][0]) / 2 : bands[index][1] + outerAisleGap;
  const [toBelow, toAbove] = [z - below, above - z];
  if (Math.abs(toBelow - toAbove) < 0.01) return towardZ < z ? below : above;
  return toBelow < toAbove ? below : above;
}

/**
 * The x of the clearest line through the legroom in front of `seat`, between its own chair
 * and the next chair toward the stage, sideways to `aisleZ`: next to a block whose chairs
 * stand at other spacings, the middle of the legroom may not be clear.
 */
function legroomX(byZ: GroundPoint[], seat: GroundPoint, aisleZ: number, spacing: number): number {
  const [low, high] = [Math.min(seat[1], aisleZ) - chairHalfWidth, Math.max(seat[1], aisleZ) + chairHalfWidth];
  const front = seat[0] - spacing;
  const xs = [front, seat[0]];
  for (let index = firstAtOrAbove(byZ, low); index < byZ.length && byZ[index][1] <= high; index++) {
    const [x] = byZ[index];
    if (x > front && x < seat[0]) xs.push(x);
  }
  xs.sort((a, b) => a - b);
  let best = { gap: 0, x: seat[0] - spacing / 2 };
  for (let index = 1; index < xs.length; index++) {
    const gap = xs[index] - xs[index - 1];
    if (gap > best.gap) best = { gap, x: (xs[index] + xs[index - 1]) / 2 };
  }
  return best.x;
}

/** The first index of chairs sorted by z whose z is at least `z`. */
function firstAtOrAbove(byZ: GroundPoint[], z: number): number {
  let [low, high] = [0, byZ.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (byZ[middle][1] < z) low = middle + 1;
    else high = middle;
  }
  return low;
}

export interface ChairWays {
  /** Past this x the field is open: no chairs on the line-up side. */
  openFieldX: number;
  /** The way from a chair to the line-up point, chair first. */
  toLine(block: SeatBlock, row: number, seatNumber: number): GroundPoint[];
}

/** Builds the way out of every chair to the line-up point `start` (the route's first point). */
export function createChairWays(blocks: SeatBlock[], start: GroundPoint): ChairWays {
  const chairs = everyChair(blocks);
  const bands = chairBands(chairs);
  const byZ = [...chairs].sort((a, b) => a[1] - b[1]);
  const openFieldX = chairs.reduce((most, [x]) => Math.max(most, x), -Infinity) + pastLastChair;

  const toLine = (block: SeatBlock, row: number, seatNumber: number): GroundPoint[] => {
    const seat = seatGroundPoint(block, row, seatNumber);
    const aisleZ = nearestAisle(bands, seat[1], start[1]);
    const legroom: GroundPoint = [legroomX(byZ, seat, aisleZ, block.seatSpacing), seat[1]];
    const points: GroundPoint[] = [seat, legroom, [legroom[0], aisleZ], [openFieldX, aisleZ], start];
    return points.filter(
      (point, index) =>
        index === 0 || Math.hypot(point[0] - points[index - 1][0], point[1] - points[index - 1][1]) > 0.01,
    );
  };
  return { openFieldX, toLine };
}

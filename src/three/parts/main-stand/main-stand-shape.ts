// The main stand on the south straight as a part, built the way Reval's Google Earth views
// show it: an open upper tier of seat rows rising behind the bowl's top walkway, cut into six
// blocks by aisles, a dark entry slot (vomitory) in each outer block, a flat box in the middle,
// a parapet on a tall back wall and solid end walls. No roof: the aerial views show the seats
// from above. Stadium frame (meters): x along the straight, +z away from the field. The
// organizer files give the plan only, so the heights are estimates.
// Detailed 3D landmark parts (feature 11). Owner: landmark parts (src/three/parts).
import { type BufferGeometry, ExtrudeGeometry, Shape, Vector2 } from "three";
import type { OvalPoint } from "@/three/stadium/oval-path";
import { standsBackRadius, standsTopHeight } from "@/three/stadium/stadium-shape";
import { type StandProfile, sweepProfile } from "@/three/stadium/stand-geometry";
import { box, buildOnce, placed, weldByMaterial } from "../part-kit";

export const upperTier = {
  halfLength: 34,
  /** Where the tier starts: just behind the bowl's top walkway railing. */
  front: standsBackRadius + 0.3,
  /** Height of the tier's front wall top, above the bowl's walkway. */
  frontTop: standsTopHeight + 1.6,
  rows: 12,
  rowDepth: 0.8,
  rowRise: 0.45,
  parapet: 1,
  wall: 0.4,
  blocks: 6,
  aisleWidth: 1.4,
  /** The middle box sits on the front rows of the two middle blocks. */
  box: { halfLength: 8, depth: 3.8, height: 3.4 },
  /** Each entry slot spans these rows (from 0) and this width. */
  slot: { firstRow: 5, lastRow: 8, width: 3 },
};

const { front, frontTop, rows, rowDepth, rowRise, halfLength } = upperTier;
const slope = Math.atan2(rowRise, rowDepth);
/** Where the last row ends, and its height. */
export const tierBack = front + rows * rowDepth;
export const tierTop = frontTop + rows * rowRise;

/** Height of the line through the row edges, `out` meters behind the tier's front. */
function pitchHeight(out: number): number {
  return frontTop + out * Math.tan(slope);
}

/** Middle of each block along x, west to east. */
export function blockCenters(): number[] {
  const width = (2 * halfLength) / upperTier.blocks;
  return Array.from(
    { length: upperTier.blocks },
    (_, index) => -halfLength + (index + 0.5) * width,
  );
}

/** x of every aisle between two blocks. */
export function aisleXs(): number[] {
  const width = (2 * halfLength) / upperTier.blocks;
  return Array.from(
    { length: upperTier.blocks - 1 },
    (_, index) => -halfLength + (index + 1) * width,
  );
}

/** Blocks with an entry slot: the four outside the middle box. */
export function slotXs(): number[] {
  return blockCenters().filter((x) => Math.abs(x) > upperTier.box.halfLength);
}

function rowsProfile(): StandProfile {
  const profile: StandProfile = [[0, frontTop]];
  for (let row = 0; row < rows; row += 1) {
    profile.push([(row + 1) * rowDepth, frontTop + row * rowRise]);
    profile.push([(row + 1) * rowDepth, frontTop + (row + 1) * rowRise]);
  }
  return profile;
}

/** The tier's front wall over the bowl's railing. */
function frontWallProfile(): StandProfile {
  return [
    [0, standsTopHeight - 0.8],
    [0, frontTop],
  ];
}

/** The parapet behind the last row and the back wall down to the ground. */
function backWallProfile(): StandProfile {
  const back = rows * rowDepth;
  return [
    [back, tierTop],
    [back, tierTop + upperTier.parapet],
    [back + upperTier.wall, tierTop + upperTier.parapet],
    [back + upperTier.wall, 0],
  ];
}

/** The straight path along the stand's front edge, pointing away from the field. */
function straightPath(): OvalPoint[] {
  return [
    { x: halfLength, z: front, outX: 0, outZ: 1 },
    { x: -halfLength, z: front, outX: 0, outZ: 1 },
  ];
}

/** A solid end wall: the tier's side outline from the ground, `thickness` thick along x. */
function endWall(atX: number, thickness: number): BufferGeometry {
  const back = tierBack + upperTier.wall;
  const outline = [
    [front, 0],
    [front, frontTop + 0.9],
    [back, tierTop + upperTier.parapet],
    [back, 0],
  ].map(([z, y]) => new Vector2(z, y));
  const solid = new ExtrudeGeometry(new Shape(outline), { depth: thickness, bevelEnabled: false });
  // The outline lies in x/y and grows along +z; a quarter turn about y puts its first axis on
  // the stadium's z and grows it toward -x, so the wall spans atX - thickness to atX.
  return placed(solid, [atX, 0, 0], [0, -Math.PI / 2, 0]);
}

/** A dark slot in the rows with low side walls, following the slope of the tier. */
function entrySlot(x: number) {
  const { firstRow, lastRow, width } = upperTier.slot;
  const startOut = firstRow * rowDepth;
  const endOut = (lastRow + 1) * rowDepth;
  const middleOut = (startOut + endOut) / 2;
  const length = (endOut - startOut) / Math.cos(slope);
  const z = front + middleOut;
  const y = pitchHeight(middleOut);
  const turn: [number, number, number] = [-slope, 0, 0];
  return {
    opening: [box([width, 0.08, length], [x, y + 0.06, z], turn)],
    sides: [-1, 1].map((side) =>
      box([0.25, 1, length], [x + side * (width / 2 + 0.125), y + 0.5, z], turn),
    ),
  };
}

function middleBox() {
  const { halfLength: boxHalf, depth, height } = upperTier.box;
  const center: [number, number, number] = [0, frontTop + height / 2, front + depth / 2];
  return {
    body: box([boxHalf * 2, height, depth], center),
    glass: box([boxHalf * 2 - 0.6, height * 0.6, 0.1], [0, frontTop + height * 0.55, front - 0.05]),
  };
}

export const mainStandShape = buildOnce(() => {
  const slots = slotXs().map(entrySlot);
  const middle = middleBox();
  return {
    rows: sweepProfile(straightPath(), rowsProfile()),
    ...weldByMaterial({
      concrete: [
        sweepProfile(straightPath(), frontWallProfile()),
        sweepProfile(straightPath(), backWallProfile()),
        endWall(-halfLength, 0.6),
        endWall(halfLength + 0.6, 0.6),
        ...slots.flatMap((slot) => slot.sides),
        middle.body,
      ],
      opening: slots.flatMap((slot) => slot.opening),
      glass: [middle.glass],
    }),
  };
});

/** Where spectators sit on the upper tier: every row, skipping aisles, slots and the box. */
export function upperTierSeats(spacing: number): [number, number, number][] {
  const seats: [number, number, number][] = [];
  const clear = (x: number, row: number) => {
    const out = (row + 0.5) * rowDepth;
    const inAisle = aisleXs().some((aisle) => Math.abs(x - aisle) < upperTier.aisleWidth / 2 + 0.2);
    const { firstRow, lastRow, width } = upperTier.slot;
    const inSlot =
      row >= firstRow - 1 &&
      row <= lastRow &&
      slotXs().some((slot) => Math.abs(x - slot) < width / 2 + 0.4);
    const inBox = Math.abs(x) < upperTier.box.halfLength + 0.3 && out < upperTier.box.depth + 0.4;
    return !inAisle && !inSlot && !inBox;
  };
  for (let row = 0; row < rows; row += 1) {
    const z = front + (row + 0.5) * rowDepth;
    const height = frontTop + row * rowRise + 0.45;
    for (let x = -halfLength + 0.6; x <= halfLength - 0.6; x += spacing) {
      if (clear(x, row)) seats.push([x, height, z]);
    }
  }
  return seats;
}

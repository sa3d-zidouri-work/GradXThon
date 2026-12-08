// The stage's TOP View on the organizers' CAD seating plan (مخطط الجلوس.pdf), read from the
// plan's lines with pdfplumber, in meters in the stage frame: origin at the stage center on the
// ground, +x toward the graduates, z across. Overall 17.57 m deep and 36.31 m wide, like the
// stage in data/seating-layout.json. The plan is symmetric, so only the north half (z < 0) is
// listed, from the back center to the front center; `closedOutline` adds the south half.
// Detailed 3D landmark parts (features 11, 17). Owner: landmark parts (src/three/parts).

/** A point on the plan: [x, z]. */
export type PlanPoint = [number, number];

/** Back edge, angled back side and front corner of the platform. */
export const platformBack: PlanPoint[] = [
  [-8.75, 0],
  [-8.75, -8.18],
  [-1.97, -18.16],
  [3.46, -16.3],
];

/** The four stair edges, from the deck's top edge (first) down to the ground line (last):
 *  each runs from the front corner, out to the knee and in to the front. */
export const stairEdges: PlanPoint[][] = [
  [
    [3.46, -14.43],
    [7.44, -9.66],
    [5.43, -4.66],
    [5.43, 0],
  ],
  [
    [3.46, -15.04],
    [7.89, -9.73],
    [5.84, -4.58],
    [5.84, 0],
  ],
  [
    [3.46, -15.67],
    [8.35, -9.81],
    [6.23, -4.51],
    [6.23, 0],
  ],
  [
    [3.46, -16.3],
    [8.82, -9.88],
    [6.64, -4.42],
    [6.64, 0],
  ],
];

/** The LED wall line: straight across the back, then angled toward the back corner. */
export const wallLine: PlanPoint[] = [
  [-8.26, 0],
  [-8.26, -8.03],
  [-3.18, -15.5],
];

/** The 13 guest chairs along the angled back side, from the back to the front. */
export const sideChairs = {
  first: [-5.48, -7.09] as PlanPoint,
  last: [0.07, -15.28] as PlanPoint,
  count: 13,
};

/** The three chairs at the back center, and the lectern 2 m in front of them. */
export const centerChairs: PlanPoint[] = [
  [-4.4, -1.1],
  [-4.4, 0],
  [-4.4, 1.1],
];
export const lecternPlan: PlanPoint = [-2.04, 0];

/** The whole outline: the north half, then the same points mirrored to the south. */
export function closedOutline(northHalf: PlanPoint[]): PlanPoint[] {
  const unique = northHalf.filter(
    (point, index) => index === 0 || point.join() !== northHalf[index - 1].join(),
  );
  const south = unique
    .slice(1, -1)
    .reverse()
    .map(([x, z]): PlanPoint => [x, -z]);
  return [...unique, ...south];
}

/** An open line from the north end across to the mirrored south end (front edges). */
export function acrossBothSides(northHalf: PlanPoint[]): PlanPoint[] {
  const south = northHalf
    .slice(0, -1)
    .reverse()
    .map(([x, z]): PlanPoint => [x, -z]);
  return [...northHalf, ...south];
}

/** The outline of the platform down to one stair edge (0 is the deck itself). */
export function outlineToStair(stair: number): PlanPoint[] {
  return closedOutline([...platformBack, ...stairEdges[stair]]);
}

const [, wallCorner, wallEnd] = wallLine;

/** Turn about +y that makes a part facing +x face inward off the north angled side; the
 *  south side uses the same turn negated. */
export const sideTurn = -Math.atan2(wallEnd[0] - wallCorner[0], wallCorner[1] - wallEnd[1]);

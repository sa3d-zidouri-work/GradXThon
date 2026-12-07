// The stage deck as a part, shaped exactly like the stage on the organizers' CAD seating plan
// (stage-plan): the platform with its angled back sides and angled front, three steps down on
// every front edge, LED lips along every stair edge, the 13 guest chairs along each
// angled side, the three center chairs, the lectern in front of them and a runner from the
// lectern down the front steps. Stage frame: origin at the stage center on the ground, +x
// toward the graduates, z across. Detailed 3D landmark parts (features 11, 17).
// Owner: landmark parts (src/three/parts).
import type { BufferGeometry } from "three";
import { box, placed, slab, strut, type Triple, weld, weldByMaterial } from "../part-kit";
import {
  acrossBothSides,
  centerChairs,
  lecternPlan,
  outlineToStair,
  type PlanPoint,
  sideChairs,
  sideTurn,
  stairEdges,
} from "./stage-plan";

/** Deck height (estimate: the plan is a top view; matches the Class 55 photo). */
export const deckHeight = 1.5;

const stepCount = stairEdges.length - 1;

/** Where the lectern stands, for the crest and anything that faces it. */
export function lecternSpot(): Triple {
  return [lecternPlan[0], deckHeight, lecternPlan[1]];
}

/** One chair facing +x, turned by `turn` about +y and set on the deck at `spot`. */
function chairAt([x, z]: PlanPoint, turn: number): BufferGeometry {
  const chair = weld([
    box([0.5, 0.45, 0.5], [0, 0.22, 0]),
    box([0.6, 0.12, 0.6], [0, 0.5, 0]),
    box([0.12, 0.8, 0.6], [-0.3, 0.9, 0]),
  ]);
  return placed(chair, [x, deckHeight, z], [0, turn, 0]);
}

function guestChairs(): BufferGeometry[] {
  const { first, last, count } = sideChairs;
  const north = Array.from({ length: count }, (_, index): PlanPoint => {
    const along = index / (count - 1);
    return [first[0] + (last[0] - first[0]) * along, first[1] + (last[1] - first[1]) * along];
  });
  return [
    ...north.map((spot) => chairAt(spot, sideTurn)),
    ...north.map(([x, z]) => chairAt([x, -z], -sideTurn)),
    ...centerChairs.map((spot) => chairAt(spot, 0)),
  ];
}

/** Thin glowing strips along one stair edge, across both sides, at one height. */
function lipAlong(edge: PlanPoint[], y: number): BufferGeometry[] {
  const line = acrossBothSides(edge);
  return line.slice(0, -1).map((point, index) => {
    const next = line[index + 1];
    return strut([point[0], y, point[1]], [next[0], y, next[1]], 0.05);
  });
}

/** The runner from the lectern to the front edge, then over each front step. */
function runner(): BufferGeometry[] {
  const width = 2.4;
  const deckFront = stairEdges[0][3][0];
  const steps = Array.from({ length: stepCount }, (_, index) => {
    const from = stairEdges[index][3][0];
    const to = stairEdges[index + 1][3][0];
    const top = (deckHeight * (stepCount - index)) / (stepCount + 1);
    return box([to - from, 0.03, width], [(from + to) / 2, top + 0.015, 0]);
  });
  return [
    box(
      [deckFront - lecternPlan[0], 0.03, width],
      [(deckFront + lecternPlan[0]) / 2, deckHeight + 0.015, 0],
    ),
    ...steps,
  ];
}

export function stageDeckShape() {
  const [lecternX] = lecternSpot();
  return weldByMaterial({
    deck: [
      slab(outlineToStair(0), 0, deckHeight),
      ...Array.from({ length: stepCount }, (_, index) =>
        slab(outlineToStair(index + 1), 0, (deckHeight * (stepCount - index)) / (stepCount + 1)),
      ),
    ],
    // Every stair edge on the plan glows along its top, so the steps read at night.
    lip: stairEdges.flatMap((edge, index) =>
      lipAlong(edge, (deckHeight * (stepCount + 1 - index)) / (stepCount + 1)),
    ),
    carpet: runner(),
    lectern: [
      box([0.8, 1.15, 1.3], [lecternX, deckHeight + 0.58, 0]),
      box([1.0, 0.08, 1.5], [lecternX, deckHeight + 1.19, 0]),
    ],
    chairs: guestChairs(),
  });
}

// Unit tests for the detailed 3D landmark parts: each part is built from real sizes, so these
// check the built geometry against them (mast height, bus length and wheels on the ground,
// gate span and height behind the bowl, stage set inside the CAD stage plus its towers).
// Detailed 3D landmark parts. Owner: landmark parts (src/three/parts).
import { Box3, type BufferGeometry } from "three";
import { describe, expect, it } from "vitest";
import { busSize, shuttleBusShape } from "@/three/parts/bus/shuttle-bus-shape";
import { floodlightMastShape, mastSize } from "@/three/parts/floodlight/floodlight-mast-shape";
import { gateHouseShape, gateSize } from "@/three/parts/gate/gate-house-shape";
import {
  aisleXs,
  mainStandShape,
  tierBack,
  tierTop,
  upperTier,
  upperTierSeats,
} from "@/three/parts/main-stand/main-stand-shape";
import { box, strut, weld } from "@/three/parts/part-kit";
import { ledWallShape } from "@/three/parts/stage/led-wall-shape";
import { deckHeight, stageDeckShape } from "@/three/parts/stage/stage-deck-shape";
import { getJourneyData } from "@/data";
import { halfStraight, standsBackRadius, standsTopHeight } from "@/three/stadium/stadium-shape";

/** The four corners of the field, where the graduate chairs reach furthest. */
function fieldCorners(length: number, width: number): [number, number][] {
  return [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz): [number, number] => [(sx * length) / 2, (sz * width) / 2]),
  );
}

/** How far a point lies from the oval's middle line (the CAD rings' distance). */
function ovalDistance(x: number, z: number): number {
  const along = Math.max(0, Math.abs(x) - halfStraight);
  return Math.hypot(along, z);
}

/**
 * Seen by a seated graduate at the field point, the top walkway's back edge hides everything
 * at the gate below this height.
 */
function hiddenHeightAt(gate: [number, number], eye: [number, number]): number {
  const eyeHeight = 1.15;
  const steps = 4000;
  let rimShare = 1;
  for (let step = 1; step <= steps; step++) {
    const share = step / steps;
    const x = eye[0] + (gate[0] - eye[0]) * share;
    const z = eye[1] + (gate[1] - eye[1]) * share;
    if (ovalDistance(x, z) >= standsBackRadius) {
      rimShare = share;
      break;
    }
  }
  return eyeHeight + (standsTopHeight - eyeHeight) / rimShare;
}

function bounds(...geometries: BufferGeometry[]): Box3 {
  const total = new Box3();
  for (const geometry of geometries) {
    geometry.computeBoundingBox();
    if (geometry.boundingBox) total.union(geometry.boundingBox);
  }
  return total;
}

describe("part kit", () => {
  it("runs a strut exactly between its two end points", () => {
    const size = bounds(strut([0, 0, 0], [0, 10, 0], 0.1));
    expect(size.min.y).toBeCloseTo(0);
    expect(size.max.y).toBeCloseTo(10);
  });

  it("welds indexed and unindexed pieces into one geometry", () => {
    const welded = weld([box([1, 1, 1], [0, 0, 0]), box([1, 1, 1], [3, 0, 0]).toNonIndexed()]);
    expect(bounds(welded).max.x).toBeCloseTo(3.5);
  });
});

describe("floodlight mast", () => {
  it("rises to the platform under the lamp head, on a footing at ground level", () => {
    const { mast } = floodlightMastShape();
    const size = bounds(mast.steel, mast.concrete);
    // The slanted legs' round ends dip a few centimeters into the footing.
    expect(Math.abs(size.min.y)).toBeLessThan(0.1);
    expect(size.max.y).toBeGreaterThan(mastSize.height - 2);
    expect(size.max.y).toBeLessThan(mastSize.height);
  });
});

describe("shuttle bus", () => {
  it("is a full-size bus with its wheels on the ground", () => {
    const part = shuttleBusShape();
    const size = bounds(part.body);
    expect(size.max.x - size.min.x).toBeCloseTo(busSize.length, 0);
    expect(bounds(part.tyre).min.y).toBeCloseTo(0);
    expect(bounds(part.body).max.y).toBeLessThan(busSize.height + 0.5);
  });
});

describe("stadium gate", () => {
  it("spans the fence on both sides and keeps every piece and the sign under its top", () => {
    const part = gateHouseShape();
    const size = bounds(part.steel, part.stone, part.roof);
    expect(size.max.x).toBeCloseTo(gateSize.fenceReach, 0);
    expect(size.min.x).toBeCloseTo(-gateSize.fenceReach, 0);
    expect(size.max.y).toBeLessThanOrEqual(gateSize.topY);
    expect(gateSize.lintelY + gateSize.signDiameter / 2).toBeLessThanOrEqual(gateSize.topY);
  });

  it("hides behind the bowl from every corner of the field, so it never floats above it", () => {
    const { field, gates } = getJourneyData().seating;
    for (const gate of gates) {
      for (const [x, z] of fieldCorners(field.length, field.width)) {
        expect(gateSize.topY).toBeLessThan(hiddenHeightAt(gate.position, [x, z]));
      }
    }
  });
});

describe("main stand", () => {
  it("rises behind the bowl's top walkway, from its front wall to the parapet", () => {
    const part = mainStandShape();
    const size = bounds(part.rows, part.concrete);
    expect(size.min.z).toBeGreaterThanOrEqual(standsBackRadius);
    expect(size.max.z).toBeCloseTo(tierBack + upperTier.wall, 1);
    expect(size.max.y).toBeCloseTo(tierTop + upperTier.parapet, 1);
    expect(Math.abs(size.min.x)).toBeCloseTo(upperTier.halfLength + 0.6, 1);
  });

  it("seats its guests on the rows and keeps the aisles clear", () => {
    const seats = upperTierSeats(0.6);
    expect(seats.length).toBeGreaterThan(800);
    for (const [x, , z] of seats) {
      expect(z).toBeGreaterThan(upperTier.front);
      expect(z).toBeLessThan(tierBack);
      aisleXs().forEach((aisle) =>
        expect(Math.abs(x - aisle)).toBeGreaterThan(upperTier.aisleWidth / 2),
      );
    }
  });
});

describe("stage set", () => {
  const { depth, width } = getJourneyData().seating.stage;

  it("keeps the deck and its steps at deck height and inside the CAD stage", () => {
    const deck = stageDeckShape();
    const size = bounds(deck.deck);
    expect(size.max.y).toBeCloseTo(deckHeight);
    expect(size.min.y).toBeCloseTo(0);
    // The plan's lines and the data's rounded size agree to within a few centimeters.
    expect(size.max.x - size.min.x).toBeCloseTo(depth, 0);
    expect(size.max.z).toBeLessThanOrEqual(width / 2 + 0.05);
  });

  it("puts the guest chairs and lectern on the deck", () => {
    const deck = stageDeckShape();
    expect(bounds(deck.chairs).min.y).toBeCloseTo(deckHeight);
    expect(bounds(deck.lectern).min.y).toBeCloseTo(deckHeight);
  });

  it("fits every screen and column on the LED wall's backing, wings included", () => {
    const wall = ledWallShape();
    const backing = bounds(wall.pieces.backing);
    for (const panel of [wall.center, ...wall.sides, ...wall.columns]) {
      const [, y, z] = panel.center;
      const reachZ = (panel.width / 2) * Math.abs(Math.cos(panel.turn));
      expect(Math.abs(z) + reachZ).toBeLessThanOrEqual(backing.max.z);
      expect(y + panel.height / 2).toBeLessThanOrEqual(backing.max.y);
    }
  });
});

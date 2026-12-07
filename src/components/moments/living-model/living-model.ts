// "The stadium as a living model": the stadium lifts apart into the parts it is built from,
// each floating at its own height with its name, and clicks back together. The parts and
// their names follow the organizers' CAD plan and the parts it was rebuilt from; where each
// name floats comes from the seating data and the stadium's built shape. Plain math, no 3D
// objects, so the timing is tested. Owner: stream 4 (moments, sharing and offline).
import type { SeatingLayoutFile } from "@/contracts/data-files";
import type { Vec3 } from "@/contracts/scene";
import type { MessageKey } from "@/i18n/messages";
import { tierBack, tierTop } from "@/three/parts/main-stand/main-stand-shape";
import {
  floodlightMasts,
  halfStraight,
  stands,
  standsTopHeight,
  track,
} from "@/three/stadium/stadium-shape";

export type ModelPartId =
  "field" | "seats" | "officials" | "stage" | "gates" | "stands" | "mainStand" | "masts";

export interface ModelPart {
  /** The name floating over the part while the model is apart, as a screen-text key. */
  name: MessageKey;
  /** How high the part floats when the model is apart, in meters. */
  lift: number;
  /** Building order, from the ground up: taking apart starts from the top part, putting
   *  together from the ground. */
  order: number;
  /** Where the name floats, before the lift. */
  nameAt: Vec3;
}

/** Seconds between one part starting to move and the next. */
const stagger = 0.14;
/** The top part's order. */
const topOrder = 7;
/** Seconds each part takes to lift or to drop. */
const moveSeconds = 0.9;
/** After landing, a part hops this share of its lift and settles: the click back in place. */
const clickHop = 0.05;
const clickSeconds = 0.25;

export function modelParts(seating: SeatingLayoutFile): Record<ModelPartId, ModelPart> {
  const { stage, blocks, gates } = seating;
  const middle = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;
  const mastAngle = (floodlightMasts.angleDeg * Math.PI) / 180;
  // Names float on the side the station's camera looks from (+x, +z), so they stay in sight.
  const nearGate = [...gates].sort(
    (a, b) => b.position[0] + b.position[1] - a.position[0] - a.position[1],
  )[0];
  const gateAt = nearGate?.position ?? [0, stands.frontRadius];
  return {
    field: {
      name: "moments.modelField",
      lift: 0,
      order: 0,
      nameAt: [halfStraight * 0.7, 1, track.innerRadius * 0.6],
    },
    seats: {
      name: "moments.modelSeats",
      lift: 6,
      order: 1,
      nameAt: [
        middle(blocks.map((block) => block.origin[0])),
        2,
        middle(blocks.map((block) => block.origin[1])),
      ],
    },
    officials: {
      name: "moments.modelOfficials",
      lift: 10,
      order: 2,
      nameAt: [stage.center[0] + stage.depth / 2 + 8, 2, stage.center[1] - stage.width / 2],
    },
    stage: {
      name: "moments.modelStage",
      lift: 14,
      order: 3,
      nameAt: [stage.center[0], 14, stage.center[1]],
    },
    gates: { name: "moments.modelGates", lift: 18, order: 4, nameAt: [gateAt[0], 8, gateAt[1]] },
    stands: {
      name: "moments.modelStands",
      lift: 24,
      order: 5,
      nameAt: [0, standsTopHeight + 2, -(stands.frontRadius + 6)],
    },
    mainStand: {
      name: "moments.modelMainStand",
      lift: 30,
      order: 6,
      nameAt: [0, tierTop + 2, tierBack],
    },
    masts: {
      name: "moments.modelMasts",
      lift: 16,
      order: 7,
      nameAt: [
        Math.cos(mastAngle) * floodlightMasts.radius,
        floodlightMasts.height * 0.7,
        Math.sin(mastAngle) * floodlightMasts.radius,
      ],
    },
  };
}

const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

/**
 * How far apart one part is (0 in place, 1 fully lifted), `seconds` after the model was
 * asked to come apart (`isApart`) or back together.
 */
export function apartness(order: number, seconds: number, isApart: boolean): number {
  if (isApart) {
    const lift = (seconds - (topOrder - order) * stagger) / moveSeconds;
    return lift <= 0 ? 0 : lift >= 1 ? 1 : easeOutBack(lift);
  }
  const drop = (seconds - order * stagger) / moveSeconds;
  if (drop <= 0) return 1;
  if (drop < 1) return 1 - drop * drop;
  const settle = ((drop - 1) * moveSeconds) / clickSeconds;
  return settle < 1 ? clickHop * Math.sin(settle * Math.PI) : 0;
}

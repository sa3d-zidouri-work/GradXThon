// Poses every figure of an instanced crowd each frame and keeps what each body is doing: the
// stride drawn from the distance walked (feet planted, never sliding), a walk that eases in
// and out instead of snapping, standing up from the chair and sitting down (a short lean
// forward while the body rises or settles), and a glance toward the stage while passing it.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import { type InstancedBufferAttribute, type InstancedMesh, Matrix4, Object3D } from "three";
import { figureMotion, footStep, stepMotion } from "./figure-look";
import { createFigurePose, type FigurePose } from "./figure-pose";
import { type FigurePiece, seatedDrop } from "./figure-shape";

/** How long standing up or sitting down takes, in real milliseconds. */
const sitMs = 700;
/** Walkers glance at the stage from this many meters away, turning the head this far. */
const glanceMeters = 30;
const glanceMost = 0.6;
/** How quickly a walk starts or stops, and a head turns, in real milliseconds. */
const walkEaseMs = 150;
const headEaseMs = 450;

export interface CrowdMotion {
  lastWalked: Float64Array;
  walking: Float32Array;
  headTurn: Float32Array;
  wasSeated: Uint8Array;
  /** When each figure last sat down or stood up (ms; -Infinity: never seen changing). */
  sitChangedAt: Float64Array;
  /** When the crowd was last posed (ms); NaN before the first time. */
  lastNow: number;
}

export function createCrowdMotion(count: number): CrowdMotion {
  return {
    lastWalked: new Float64Array(count),
    walking: new Float32Array(count),
    headTurn: new Float32Array(count),
    wasSeated: new Uint8Array(count),
    sitChangedAt: new Float64Array(count).fill(-Infinity),
    lastNow: Number.NaN,
  };
}

const pose: FigurePose = createFigurePose();
const body = new Object3D();
body.rotation.order = "YXZ";
const foot = new Matrix4();
const ease = (t: number) => t * t * (3 - 2 * t);

/** Head turn toward a ground point, if the figure walks near it and it is not behind. */
function glance(at: [number, number] | undefined, isWalking: boolean): number {
  if (!at || !isWalking) return 0;
  const [dx, dz] = [at[0] - pose.x, at[1] - pose.z];
  const distance = Math.hypot(dx, dz);
  if (distance > glanceMeters) return 0;
  const turn = Math.atan2(Math.sin(Math.atan2(dx, dz) - pose.heading), Math.cos(Math.atan2(dx, dz) - pose.heading));
  if (Math.abs(turn) > 2) return 0;
  return Math.max(-glanceMost, Math.min(glanceMost, turn)) * (1 - distance / glanceMeters);
}

export interface PlaceCrowdInput {
  meshes: InstancedMesh[];
  pieces: FigurePiece[];
  indices: number[];
  motion: CrowdMotion;
  bodyMotion: InstancedBufferAttribute;
  poseFigure: (index: number, pose: FigurePose) => void;
  glanceAt?: [number, number];
  now: number;
}

export function placeCrowd({ meshes, pieces, indices, motion, bodyMotion, poseFigure, glanceAt, now }: PlaceCrowdInput) {
  const state = bodyMotion.array as Float32Array;
  const isFirstFrame = Number.isNaN(motion.lastNow);
  const elapsed = isFirstFrame ? 0 : Math.min(now - motion.lastNow, 200);
  const walkBlend = 1 - Math.exp(-elapsed / walkEaseMs);
  const headBlend = 1 - Math.exp(-elapsed / headEaseMs);
  indices.forEach((figure, slot) => {
    pose.visible = true;
    poseFigure(figure, pose);
    const { walked, seated } = pose;
    const isWalking = !isFirstFrame && !seated && walked !== motion.lastWalked[slot];
    motion.lastWalked[slot] = walked;
    if (!isFirstFrame && motion.wasSeated[slot] !== Number(seated)) motion.sitChangedAt[slot] = now;
    motion.wasSeated[slot] = Number(seated);
    const settling = ease(Math.min(1, (now - motion.sitChangedAt[slot]) / sitMs));
    const drop = seatedDrop * (seated ? settling : 1 - settling);
    const lean = Math.sin(settling * Math.PI) * 0.22;
    const walking = (motion.walking[slot] += ((isWalking ? 1 : 0) - motion.walking[slot]) * walkBlend);
    const headTurn = (motion.headTurn[slot] += (glance(glanceAt, isWalking) - motion.headTurn[slot]) * headBlend);

    const { lift, rock } = stepMotion(walked, seated);
    body.position.set(pose.x, pose.y + lift * walking - drop, pose.z);
    body.rotation.set(lean, pose.heading, rock * walking);
    body.scale.setScalar(pose.visible ? 1 : 0);
    body.updateMatrix();
    state.set([(walked / figureMotion.stepLength) * Math.PI, walking, headTurn], slot * 3);

    pieces.forEach((piece, index) => {
      if (!piece.foot) return meshes[index].setMatrixAt(slot, body.matrix);
      const step = footStep(walked, piece.foot, seated);
      const stride = seated ? 1 : walking;
      foot.makeTranslation(0, (step.lift - lift) * stride + drop, step.forward * stride);
      meshes[index].setMatrixAt(slot, foot.premultiply(body.matrix));
    });
  });
  motion.lastNow = now;
  bodyMotion.needsUpdate = true;
  for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
}

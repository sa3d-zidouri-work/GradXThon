// Tests for "look around from your seat": the view starts on the stage, a drag turns the
// head, and on a phone the way it faced when the look began becomes the way to the stage.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import {
  gazeTarget,
  gazeToward,
  phoneGaze,
  yawOf,
  type GazeState,
} from "@/components/moments/seat-look/seat-gaze";

const stageAhead = gazeToward([0, 1, 0], [0, 6, -20]);
const fresh = (): GazeState => ({
  stageYaw: stageAhead.yaw,
  stagePitch: stageAhead.pitch,
  dragYaw: 0,
  dragPitch: 0,
  tilt: null,
  startTilt: null,
});

describe("seat gaze", () => {
  it("looks toward the stage, a little up at its screen", () => {
    expect(stageAhead.yaw).toBeCloseTo(0);
    expect(stageAhead.pitch).toBeGreaterThan(0);
    expect(yawOf(gazeTarget(fresh()))).toBeCloseTo(0);
  });

  it("turns the head with a drag", () => {
    const gaze = { ...fresh(), dragYaw: Math.PI / 2 };
    expect(yawOf(gazeTarget(gaze))).toBeCloseTo(Math.PI / 2);
  });

  it("faces the stage however the phone was held when the look began", () => {
    const held = { alpha: 140, beta: 90, gamma: 0, screenAngle: 0 };
    expect(yawOf(phoneGaze(held, held, 0.3, 0))).toBeCloseTo(0.3);
    const turned = { ...held, alpha: 230 };
    expect(Math.abs(yawOf(phoneGaze(turned, held, 0.3, 0)) - 0.3)).toBeCloseTo(Math.PI / 2);
  });
});

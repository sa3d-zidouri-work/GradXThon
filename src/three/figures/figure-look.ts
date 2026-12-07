// The look of the gowned figures, as KFUPM graduates dress (from graduates' photos, Dec
// 2026): black bisht or gown, gold trim and crest, white thobe and ghutra for men, a black
// hijab for women; the satin takes the college color. Also the walk: a calm human step
// driven by the distance walked, so feet never slide whatever the playback speed.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).

export const figureLook = {
  gown: "#1a1a20",
  skin: "#c99a72",
  /** The men's thobe and ghutra. */
  white: "#f1eee6",
  /** The women's hijab. */
  hijab: "#100f13",
  /** Braid, piping, cords, crest and tassel. */
  gold: "#d8aa45",
  /** The graduate's own figure (matches the app's gold). */
  highlight: "#f5c542",
  /** Flag carried in front of a women's group (the line-up charts show a green flag). */
  groupFlag: "#1f7a4d",
};

export const figureMotion = {
  /** Meters per step (two steps make a stride). */
  stepLength: 0.7,
  /** How high the body rises as a leg passes under it, in meters. */
  bobHeight: 0.022,
  /** How far the body leans over the standing foot, in radians. */
  rockAngle: 0.018,
  /** How high a foot lifts while it swings forward, in meters. */
  footLift: 0.07,
};

/** Small rise and sway of the body for a figure that has walked this far. */
export function stepMotion(walked: number, seated: boolean): { lift: number; rock: number } {
  if (seated) return { lift: 0, rock: 0 };
  const phase = (walked / figureMotion.stepLength) * Math.PI;
  return {
    lift: figureMotion.bobHeight * Math.abs(Math.sin(phase)),
    rock: -figureMotion.rockAngle * Math.sin(phase),
  };
}

/** "walking" while the distance walked grows, "standing" while it does not. */
export type Stance = "walking" | "standing" | "seated";

/** Where one shoe is, relative to the body, after walking this far: planted on the ground
 * and sliding back under the moving body for half the stride, swinging forward for the
 * other half. Standing figures keep their feet together; seated ones rest them on the
 * floor in front of the chair. */
export function footStep(walked: number, side: 1 | -1, stance: Stance): { forward: number; lift: number } {
  const { stepLength, footLift } = figureMotion;
  if (stance === "seated") return { forward: 0.3, lift: 0 };
  if (stance === "standing") return { forward: 0, lift: 0 };
  const stride = 2 * stepLength;
  const cycle = ((walked / stride + (side === 1 ? 0 : 0.5)) % 1 + 1) % 1;
  if (cycle < 0.5) return { forward: stepLength / 2 - (cycle / 0.5) * stepLength, lift: 0 };
  const swing = (cycle - 0.5) / 0.5;
  return {
    forward: -stepLength / 2 + swing * stepLength,
    lift: footLift * Math.sin(swing * Math.PI),
  };
}

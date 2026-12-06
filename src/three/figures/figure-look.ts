// The look of the gowned figures: gown, skin and headscarf colors, the highlight gold, and
// the small walking motion. One place to tune them for the night lighting.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).

export const figureLook = {
  gown: "#1d2340",
  skin: "#c99a72",
  headscarf: "#262b44",
  /** The graduate's own figure (matches the app's gold). */
  highlight: "#f5c542",
  /** The presenter who hands out certificates on stage. */
  presenterGown: "#0f3d2b",
  /** Certificate scroll paper. */
  certificate: "#f4ecd6",
  /** Flag carried in front of a women's group (the line-up charts show a green flag). */
  groupFlag: "#1f7a4d",
};

export const figureMotion = {
  /** Meters per step; one bob per step. */
  stepLength: 0.6,
  /** How high a walking figure lifts on each step, in meters. */
  bobHeight: 0.035,
  /** How far it rocks side to side, in radians. */
  rockAngle: 0.06,
};

/** Small up-and-down and side-to-side motion for a figure that has walked this far. */
export function stepMotion(walked: number, seated: boolean): { lift: number; rock: number } {
  if (seated) return { lift: 0, rock: 0 };
  const phase = (walked / figureMotion.stepLength) * Math.PI;
  return {
    lift: figureMotion.bobHeight * Math.abs(Math.sin(phase)),
    rock: figureMotion.rockAngle * Math.sin(phase),
  };
}

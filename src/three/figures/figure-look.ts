// The look of the gowned figures, as KFUPM graduates dress (from graduates' photos, Dec
// 2026): black gown, gold trim and crest, white thobe and ghutra for men, hijab for women
// (brown, as Reval described it); the satin takes the college color. Also the highlight
// gold and the small walking motion. One place to tune them for the night lighting.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).

export const figureLook = {
  gown: "#17171b",
  skin: "#c99a72",
  /** The men's thobe and ghutra. */
  white: "#efece4",
  /** The women's hijab. */
  hijab: "#3a2a22",
  /** Trim, crest and tassel. */
  gold: "#d4a640",
  /** The graduate's own figure (matches the app's gold). */
  highlight: "#f5c542",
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

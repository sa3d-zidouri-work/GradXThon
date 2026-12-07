// The shared colors of the miniature card objects: night, gold and green from the app's design
// tokens (src/app/globals.css), the materials of the little models, and the daylight stage
// they stand on when the page is in light mode.
// Feature 40 (a 3D object on every card). Owner: stream 8 (chapters and card objects).

export const objectPalette = {
  night: "#0b1020",
  nightRaised: "#151c33",
  daySky: "#eef3fb",
  dayGround: "#cfc6b0",
  dayPlinth: "#e4ddcb",
  dayRim: "#b9c9e6",
  gold: "#f5c542",
  warmLight: "#ffd89a",
  keyLight: "#fff0d6",
  skyFill: "#4a5a9a",
  coolRim: "#6f8cff",
  green: "#3fae6a",
  paper: "#f3ecd9",
  paperShade: "#d9d0b8",
  stone: "#d9d2c0",
  ink: "#2a3354",
  gown: "#1b1f33",
  metal: "#9aa3b5",
  glass: "#3a4f7a",
  track: "#a3483a",
  turf: "#2f7d3b",
  white: "#f3f1ea",
  signBlue: "#2f6fd6",
  brakeRed: "#e0463c",
} as const;

/** Glowing parts ignore tone mapping so they stay bright against the night. */
export const glowIntensity = 2.2;

// The built shape of the KFUPM stadium (Building 36): track, stands, main stand and masts,
// in meters in the stadium frame (contracts/scene.ts). These are architecture, not ceremony
// data: the field, stage, screens, gates and seat blocks still come from
// data/seating-layout.json. Feature 11. Owner: stream 5 (3D stadium and world).
//
// Sources: the organizers' CAD seating plan draws the stadium as concentric rings around
// two curve centers 72.4 m apart, at 54.8, 64.7, 74.8 and 84.8 m (measured at 9.74 points
// per meter, the plan's own scale). Reval's Google Earth screenshots and the Class 55 photo
// give the rest: one continuous bowl, a covered main stand on the south straight, "KFUPM"
// spelled in light seats on the north straight and floodlight masts at the corners.

/** Every ring shares two curve centers, at x = ±halfStraight (CAD). */
export const halfStraight = 36.2;

/** Eight lanes whose inner edge clears the field corners. */
export const track = { innerRadius: 38.5, laneCount: 8, laneWidth: 1.22 };

/** Outer edge of the last lane. */
export const trackOuterRadius = track.innerRadius + track.laneCount * track.laneWidth;

export const stands = {
  /** The low wall in front of row 1 (CAD ring 1). */
  frontRadius: 54.8,
  frontWallHeight: 1.3,
  /** Rows reach CAD ring 2 at 64.7 m. */
  rows: 12,
  rowDepth: 0.825,
  rowRise: 0.45,
  /** Walkway along the top of the bowl. */
  walkwayDepth: 3,
  /** Grass bank sloping down to CAD ring 3 at 74.8 m. */
  embankmentDepth: 7.1,
};

/** Where the top walkway ends and the bank starts. */
export const standsBackRadius =
  stands.frontRadius + stands.rows * stands.rowDepth + stands.walkwayDepth;

/** Height of the bowl's top walkway. */
export const standsTopHeight = stands.frontWallHeight + stands.rows * stands.rowRise;

/** The outer fence with the four gates (CAD ring 4). */
export const perimeterRadius = 84.8;

/** The covered main stand on the south straight (+z), built on the bank behind the rows. */
export const mainStand = {
  halfLength: 34,
  roofHeight: 15,
  /** How far the roof reaches over the seats, measured from the building's front. */
  roofOverhang: 12,
  buildingDepth: 8,
  buildingHeight: 11,
  vipBoxHalfLength: 8,
};

/** The word spelled in light seats on the north straight, read from the field. */
export const seatLetters = { word: "KFUPM", halfLength: 32 };

/** Floodlight masts on the bank at the four corners. */
export const floodlightMasts = { height: 34, radius: 71, angleDeg: 50 };

export const palette = {
  grass: "#2f7a3e",
  grassStripe: "#368a47",
  bank: "#35583a",
  trackRed: "#a8483a",
  laneLine: "#efe7dc",
  concrete: "#c9c2b4",
  seat: "#4d6a96",
  seatLetter: "#f1ece0",
  roof: "#e9e6df",
  glassWarm: "#ffd38a",
  stageDeck: "#1b2238",
  stageGlow: "#3fa0ff",
};

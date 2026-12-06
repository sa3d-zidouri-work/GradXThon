// What a gowned figure is doing at one moment: where it stands, which way it faces, whether
// it walks or sits. Plain data, so the procession timing can be tested without 3D.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).

export type FigureVariant = "male" | "female";

export interface FigurePose {
  x: number;
  /** Height of the feet above the ground, e.g. on the stage deck. */
  y: number;
  z: number;
  /** Turn around the vertical axis, in radians; 0 faces +z. */
  heading: number;
  /** Meters walked so far; drives the step bob. Stays still while seated. */
  walked: number;
  seated: boolean;
  visible: boolean;
}

export function createFigurePose(): FigurePose {
  return { x: 0, y: 0, z: 0, heading: 0, walked: 0, seated: false, visible: true };
}

/** Heading that faces from one ground point toward another. */
export function headingToward(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.atan2(toX - fromX, toZ - fromZ);
}

// The shape of a KFUPM graduate, built once per variant and shared by every figure, single
// or instanced: men in the bisht (bisht-shape.ts), women in the gown (gown-shape.ts). Each
// piece is drawn in one material (figure-materials.ts); the two shoes are pieces of their
// own so the walk can move them. Meters; the figure stands on y = 0 and faces +z.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import type { BufferGeometry } from "three";
import { bishtPieces } from "./bisht-shape";
import type { FigureVariant } from "./figure-pose";
import { gownPieces } from "./gown-shape";

/** Eye height of a standing figure, for the first-person ride. */
export const figureEyeHeight = 1.62;
/** How far a seated figure sits lower than a standing one. */
export const seatedDrop = 0.45;

/** gown: black cloth (and the agal, cap and shoes); satin: the college color; white: thobe
 * and ghutra; headwear: the hijab. */
export type FigureMaterial = "gown" | "satin" | "gold" | "white" | "headwear" | "skin";

export interface FigurePiece {
  material: FigureMaterial;
  geometry: BufferGeometry;
  /** A shoe, and on which side: 1 the wearer's left, -1 the right. */
  foot?: 1 | -1;
}

const sharedPieces: Partial<Record<FigureVariant, FigurePiece[]>> = {};

/** The figure's pieces for one variant, built on first use and shared after that. */
export function getFigurePieces(variant: FigureVariant): FigurePiece[] {
  sharedPieces[variant] ??= variant === "female" ? gownPieces() : bishtPieces();
  return sharedPieces[variant];
}

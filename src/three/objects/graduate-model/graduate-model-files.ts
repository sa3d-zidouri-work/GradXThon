// The two detailed 3D graduates, made from the team's graduate reference sheets (themselves
// drawn from the team's photos) with image-to-3D in Artlist, and how to draw them: their
// files, which satin each wears, and the height they stand at on a card.
// Feature 40. Owner: stream 8 (chapters and card objects).
import type { Gender } from "@/contracts/domain";

/** "colored": the man's satin is a strong, even orange (keyed when the file was prepared), a
 *  hue the shader can find and replace.
 *  "silver": the woman's collar was made gray-silver, the only light, colorless part of her. */
export type SatinKind = "colored" | "silver";

export interface GraduateModelFile {
  url: string;
  satin: SatinKind;
}

/** The files added so far, by gender. A gender without one shows the hand-built gown on its
 *  card and never asks the server for a file. */
export const graduateModelFiles: Partial<Record<Gender, GraduateModelFile>> = {
  male: { url: "/media/figures/graduate-man.glb", satin: "colored" },
  female: { url: "/media/figures/graduate-woman.glb", satin: "silver" },
};

/** How the models are placed on the card's plinth. */
export const graduateModelLook = {
  /** Meters from the shoes to the top of the head (or cap), like the other card miniatures. */
  height: 1.75,
  /** Image-to-3D made both models face +x; this turn about the vertical axis (radians) makes
   *  them face the camera (+z) before they are mirrored. */
  turn: -Math.PI / 2,
  /** Image-to-3D put the gold crest on the wearer's left chest; the photos show it on the
   *  right. Drawing the model mirrored moves it there, and the rest of the dress is symmetric. */
  mirrored: true,
};

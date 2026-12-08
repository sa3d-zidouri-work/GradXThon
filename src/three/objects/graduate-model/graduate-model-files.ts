// The two detailed 3D graduates, made from the team's graduate reference sheets (themselves
// drawn from the team's photos) with image-to-3D in Artlist, and how to draw them: their
// files, which satin each wears, and the height they stand at on a card.
// Feature 40. Owner: stream 8 (chapters and card objects).
import type { Gender } from "@/contracts/domain";

/** "colored": the man's satin was made orange, a strong hue the shader can find and replace.
 *  "silver": the woman's collar was made gray-silver, the only light, colorless part of her. */
export type SatinKind = "colored" | "silver";

export interface GraduateModelFile {
  url: string;
  satin: SatinKind;
}

/** Turn on in the same commit that adds both files to public/media/figures. While off, cards
 *  show the hand-built gown and never ask the server for a file that is not there. */
export const graduateModelFilesAdded = false;

export const graduateModelFiles: Record<Gender, GraduateModelFile> = {
  male: { url: "/media/figures/graduate-man.glb", satin: "colored" },
  female: { url: "/media/figures/graduate-woman.glb", satin: "silver" },
};

/** How the models are placed on the card's plinth. */
export const graduateModelLook = {
  /** Meters from the shoes to the top of the head (or cap), like the other card miniatures. */
  height: 1.75,
  /** Image-to-3D put the gold crest on the wearer's left chest; the photos show it on the
   *  right. Drawing the model mirrored moves it there, and the rest of the dress is symmetric. */
  mirrored: true,
};

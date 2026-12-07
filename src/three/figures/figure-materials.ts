// How each piece of a graduate figure is shaded: black cloth, satin in the college color,
// gold trim, the white thobe and ghutra, the hijab and skin. Shared by single figures and
// the instanced crowd, so every graduate looks the same everywhere.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import { figureLook } from "./figure-look";
import type { FigureMaterial } from "./figure-shape";

export interface PieceShade {
  color: string;
  roughness: number;
  metalness: number;
}

/** The shade of one piece; `satin` is the college color (or the crowd's white base). */
export function pieceShade(material: FigureMaterial, satin: string): PieceShade {
  switch (material) {
    case "gown":
      return { color: figureLook.gown, roughness: 0.85, metalness: 0 };
    case "satin":
      return { color: satin, roughness: 0.35, metalness: 0.3 };
    case "gold":
      return { color: figureLook.gold, roughness: 0.35, metalness: 0.6 };
    case "white":
      return { color: figureLook.white, roughness: 0.8, metalness: 0 };
    case "headwear":
      return { color: figureLook.hijab, roughness: 0.85, metalness: 0 };
    case "skin":
      return { color: figureLook.skin, roughness: 0.7, metalness: 0 };
  }
}

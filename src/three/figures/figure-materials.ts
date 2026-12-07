// How each piece of a graduate figure is shaded: black cloth, satin in the college color,
// gold trim, the white thobe and ghutra, the hijab and skin. Satin, gold and white keep a
// soft glow of their own so they still read under the night floodlights. Shared by single
// figures and the instanced crowd, so every graduate looks the same everywhere.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import type { WebGLProgramParametersWithUniforms } from "three";
import { figureLook } from "./figure-look";
import type { FigureMaterial } from "./figure-shape";

export interface PieceShade {
  color: string;
  roughness: number;
  metalness: number;
  emissive: string;
  emissiveIntensity: number;
}

const unlit = { emissive: "#000000", emissiveIntensity: 0 };

/** The shade of one piece; `satin` is the college color (or white for the instanced crowd,
 * which colors each figure's satin itself). */
export function pieceShade(material: FigureMaterial, satin: string): PieceShade {
  switch (material) {
    case "gown":
      return { color: figureLook.gown, roughness: 0.72, metalness: 0, emissive: "#0b0c10", emissiveIntensity: 1 };
    case "satin":
      return { color: satin, roughness: 0.35, metalness: 0.15, emissive: satin, emissiveIntensity: 0.22 };
    case "gold":
      return { color: figureLook.gold, roughness: 0.35, metalness: 0.55, emissive: figureLook.gold, emissiveIntensity: 0.35 };
    case "white":
      return { color: figureLook.white, roughness: 0.8, metalness: 0, emissive: figureLook.white, emissiveIntensity: 0.12 };
    case "headwear":
      return { color: figureLook.hijab, roughness: 0.65, metalness: 0, ...unlit };
    case "skin":
      return { color: figureLook.skin, roughness: 0.7, metalness: 0, ...unlit };
  }
}

/** Makes an instanced mesh's glow take each instance's own color, as its surface does. */
export function glowInInstanceColor(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <emissivemap_fragment>",
    "#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif",
  );
}

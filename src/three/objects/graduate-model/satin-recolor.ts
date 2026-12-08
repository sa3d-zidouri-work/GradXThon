// Repaints a 3D graduate's satin in the graduate's own college color, on the graphics card.
// The models came with one fixed satin color baked into their texture (orange for the man,
// gray-silver for the woman), so the shader finds those pixels by hue, saturation and
// brightness, and gives them the college color while keeping the satin's light and shade.
// The man's satin was evened out to one strong orange when the file was prepared, so the match
// asks for a saturation no skin tone reaches.
// Feature 40. Owner: stream 8 (chapters and card objects).
import type { Color, Material, WebGLProgramParametersWithUniforms } from "three";
import type { SatinKind } from "./graduate-model-files";

/** What the shader treats as satin, in the texture's own (sRGB) colors, 0 to 1. Each pair is
 *  where the match fades in and where it is full, so edges blend instead of stepping. Silver
 *  stops short of white, so eyes and bright highlights keep their color. */
const satinMatch: Record<SatinKind, string> = {
  colored: `
    float hueIn = smoothstep(0.0, 0.03, hsv.x) * (1.0 - smoothstep(0.085, 0.11, hsv.x));
    return hueIn * smoothstep(0.72, 0.82, hsv.y) * smoothstep(0.08, 0.16, hsv.z);`,
  silver: `
    float light = smoothstep(0.38, 0.5, hsv.z) * (1.0 - smoothstep(0.88, 0.95, hsv.z));
    return (1.0 - smoothstep(0.08, 0.16, hsv.y)) * light;`,
};

/** The brightness of the satin's plain, unlit parts in the texture, matched to the new color. */
const satinBrightness: Record<SatinKind, string> = { colored: "0.9", silver: "0.75" };

const helpers = (satin: SatinKind) => `
uniform vec3 satinColor;
vec3 satinHsv(vec3 c) {
  vec4 k = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, k.wz), vec4(c.gb, k.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-6)), d / (q.x + 1e-6), q.x);
}
float satinAmount(vec3 hsv) {${satinMatch[satin]}
}
`;

const repaint = (satin: SatinKind) => `
#include <map_fragment>
{
  vec3 textureColor = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2));
  vec3 hsv = satinHsv(textureColor);
  vec3 collegeColor = pow(satinColor, vec3(1.0 / 2.2));
  vec3 repainted = clamp(collegeColor * (hsv.z / ${satinBrightness[satin]}), 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, pow(repainted, vec3(2.2)), satinAmount(hsv));
}
`;

/**
 * Makes `material` paint its satin in `color.value`, a three.js Color set from a CSS color.
 */
export function recolorSatin(material: Material, satin: SatinKind, color: { value: Color }) {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.satinColor = color;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${helpers(satin)}`)
      .replace("#include <map_fragment>", repaint(satin));
  };
  material.customProgramCacheKey = () => `graduate-satin-${satin}`;
}

// How a graduate's body moves as one walks, drawn on the graphics card so thousands of
// figures cost nothing extra: the hem of the bisht or gown is pushed forward by the leading
// leg, trails a little behind and flares as the legs part, the sleeves swing against the
// legs, and the head turns toward a point (the stage) while passing it. Each figure's state
// is three numbers: stride phase, how much it is walking (0 to 1) and head turn.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import type { WebGLProgramParametersWithUniforms } from "three";

/** Name of the per-figure state (stride phase, walking amount, head turn). */
export const bodyMotionName = "bodyMotion";

const bodyMotionGlsl = /* glsl */ `
  float walk = bodyMotion.y;
  // +1 while the wearer's left leg is forward, -1 for the right (see footStep).
  float legs = cos(bodyMotion.x) * walk;
  // -1 on the wearer's right, +1 on the left, blended across the middle so no seam tears.
  float side = clamp(transformed.x / 0.12, -1.0, 1.0);
  float hem = pow(clamp((0.95 - transformed.y) / 0.95, 0.0, 1.0), 2.0);
  transformed.z += (side * legs * 0.2 - walk * 0.03) * hem;
  transformed.x *= 1.0 + abs(legs) * 0.06 * hem;
  float arm = smoothstep(0.17, 0.27, abs(transformed.x))
    * smoothstep(0.55, 0.75, transformed.y) * (1.0 - smoothstep(1.15, 1.3, transformed.y));
  transformed.z -= side * legs * 0.05 * arm;
  float head = smoothstep(1.46, 1.53, transformed.y) * bodyMotion.z;
  transformed.xz = mat2(cos(head), -sin(head), sin(head), cos(head)) * transformed.xz;
`;

function addMotion(shader: WebGLProgramParametersWithUniforms, declaration: string) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>\n${declaration}`)
    .replace("#include <begin_vertex>", `#include <begin_vertex>\n${bodyMotionGlsl}`);
}

/** For an instanced crowd: each figure's state comes from an instanced attribute. */
export function crowdBodyMotion(shader: WebGLProgramParametersWithUniforms) {
  addMotion(shader, `attribute vec3 ${bodyMotionName};`);
}

/** For a single figure: its state comes from a uniform the figure updates every frame. */
export function figureBodyMotion(
  shader: WebGLProgramParametersWithUniforms,
  state: { value: [number, number, number] },
) {
  shader.uniforms[bodyMotionName] = state;
  addMotion(shader, `uniform vec3 ${bodyMotionName};`);
}

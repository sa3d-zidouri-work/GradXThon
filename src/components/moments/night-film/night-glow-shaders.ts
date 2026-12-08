// The night film's light, as small GPU programs: the gold route strip (a sharp core in a soft
// glow, a white-hot head where the graduate is, sparks running along the lit part and moving
// dashes on a bus ride) and the beam of light that rises from the graduate's marker.
// Every power keeps its base at or above zero: a hair below zero at a strip's edge gives a
// "not a number" pixel on some graphics chips (Apple's among them), and the glow (bloom)
// smears one such pixel over the whole picture, which then shows black.
// Part of "your night in a minute" in 3D. Owner: stream 4 (moments, sharing and offline).

export const routeVertexShader = /* glsl */ `
  attribute vec2 side;
  attribute float along;
  attribute float across;
  uniform float width;
  uniform float lift;
  varying float vAlong;
  varying float vAcross;
  void main() {
    vAlong = along;
    vAcross = across;
    vec3 corner = position + vec3(side.x, 0.0, side.y) * width * 0.5;
    corner.y += lift;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(corner, 1.0);
  }
`;

export const routeFragmentShader = /* glsl */ `
  uniform vec3 gold;
  uniform float lit;
  uniform float width;
  uniform float time;
  uniform float dashed;
  varying float vAlong;
  varying float vAcross;
  void main() {
    if (vAlong > lit) discard;
    float edge = abs(vAcross);
    float core = 1.0 - smoothstep(0.22, 0.34, edge);
    float glow = pow(max(1.0 - edge, 0.0), 2.4);
    float dash = mix(1.0, step(0.42, fract(vAlong / (width * 2.4) - time * 1.2)), dashed);
    float head = smoothstep(lit - width * 5.0, lit, vAlong);
    float spark = pow(fract((vAlong - time * width * 7.0) / (width * 14.0)), 14.0);
    vec3 hot = vec3(1.0, 0.95, 0.82);
    vec3 color = gold * (glow * 0.9 + core * dash * 1.6) + hot * core * (head * 2.2 + spark * 1.4);
    float alpha = clamp(glow * 0.55 + core * (0.35 + 0.65 * dash) + head * core, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export const beamVertexShader = /* glsl */ `
  varying float vHeight;
  void main() {
    vHeight = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const beamFragmentShader = /* glsl */ `
  uniform vec3 gold;
  uniform float strength;
  varying float vHeight;
  void main() {
    float fade = pow(max(1.0 - vHeight, 0.0), 1.6) * strength;
    gl_FragColor = vec4(gold * fade, 1.0);
    #include <colorspace_fragment>
  }
`;

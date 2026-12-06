// The main light of the world: the sun by day and the floodlights' glow by night, along the
// direction the living clock gives, with one shadow map that covers the whole stadium.
// Features 17 and 44. Owner: stream 5 (3D stadium and world).
"use client";

interface KeyLightProps {
  /** Unit direction toward the light, in the stadium frame. */
  direction: [number, number, number];
  intensity: number;
  color: string;
  castShadow: boolean;
  /** Lifts the light on tiers that skip the floodlight spotlights. */
  boost: number;
}

const distance = 200;
const shadowReach = 140;

export function KeyLight({ direction, intensity, color, castShadow, boost }: KeyLightProps) {
  const [x, y, z] = direction;
  return (
    <directionalLight
      position={[x * distance, Math.max(y, 0.15) * distance, z * distance]}
      intensity={intensity * boost}
      color={color}
      castShadow={castShadow}
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-shadowReach}
      shadow-camera-right={shadowReach}
      shadow-camera-top={shadowReach}
      shadow-camera-bottom={-shadowReach}
      shadow-camera-far={distance * 2.5}
      shadow-bias={-0.0004}
    />
  );
}

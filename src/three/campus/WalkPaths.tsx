// The safe walking paths on the campus (gathering building to gate, exit to meeting point to
// bus stop): a glowing green strip with lights marching along it, and gold pins on the places
// that matter. Features 18, 22. Owner: stream 7 (campus, buses and exit).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { GroundPoint } from "@/contracts/data-files";
import type { CampusPin } from "./campus-view";
import { pathLength, pointAlongPath, ribbonGeometry } from "./ground-geometry";
import { MapLabel } from "./MapLabel";

const safeGreen = "#7cf29a";
const marchingLights = 10;
/** Time-lapse: the lights cover the whole path in this many seconds. */
const secondsPerWalk = 8;

function SafePath({ path }: { path: GroundPoint[] }) {
  const geometry = useMemo(() => ribbonGeometry(path, 3), [path]);
  const length = useMemo(() => pathLength(path), [path]);
  const lights = useRef<Group>(null);
  useFrame(({ clock }) => {
    lights.current?.children.forEach((light, index) => {
      const share = (clock.elapsedTime / secondsPerWalk + index / marchingLights) % 1;
      const { point } = pointAlongPath(path, share * length);
      light.position.set(point[0], 0.6, point[1]);
    });
  });
  return (
    <group>
      <mesh geometry={geometry} position={[0, 0.2, 0]}>
        <meshStandardMaterial color={safeGreen} emissive={safeGreen} emissiveIntensity={0.7} />
      </mesh>
      <group ref={lights}>
        {Array.from({ length: marchingLights }, (_, index) => (
          <mesh key={index}>
            <sphereGeometry args={[0.6, 10, 8]} />
            <meshBasicMaterial color="#eafff0" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Pin({ pin }: { pin: CampusPin }) {
  return (
    <group>
      <mesh position={[pin.at[0], 12, pin.at[1]]}>
        <cylinderGeometry args={[1.2, 1.2, 24, 12]} />
        <meshStandardMaterial
          color="#f5c542"
          emissive="#f5c542"
          emissiveIntensity={1.2}
          transparent
          opacity={0.8}
        />
      </mesh>
      <MapLabel at={pin.at} text={pin.name} height={28} isYours />
    </group>
  );
}

export function WalkPaths({ paths, pins }: { paths: GroundPoint[][]; pins: CampusPin[] }) {
  return (
    <group>
      {paths.map((path, index) => (
        <SafePath key={index} path={path} />
      ))}
      {pins.map((pin) => (
        <Pin key={pin.name} pin={pin} />
      ))}
    </group>
  );
}

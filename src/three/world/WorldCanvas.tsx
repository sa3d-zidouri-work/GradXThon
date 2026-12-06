// The shared 3D canvas every station scene draws into: camera from a named shot, lights,
// orbit controls, and quality set by the device tier.
// Owner: stream 5 (3D stadium and world). Placeholder lighting until the night look lands.
"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import type { CameraShot, DeviceTier } from "@/contracts/scene";

interface WorldCanvasProps {
  shot: CameraShot;
  tier: DeviceTier;
  children: ReactNode;
}

export function WorldCanvas({ shot, tier, children }: WorldCanvasProps) {
  return (
    <Canvas
      dpr={tier === "full" ? [1, 2] : 1}
      shadows={tier === "full"}
      camera={{ position: shot.position, fov: shot.fov, near: 0.5, far: 5000 }}
    >
      <color attach="background" args={["#0b1020"]} />
      <hemisphereLight args={["#c9d6ff", "#1a1a2e", 0.8]} />
      <directionalLight position={[80, 120, 60]} intensity={1.2} castShadow={tier === "full"} />
      {children}
      <OrbitControls target={shot.target} maxPolarAngle={Math.PI / 2.1} enableDamping />
    </Canvas>
  );
}

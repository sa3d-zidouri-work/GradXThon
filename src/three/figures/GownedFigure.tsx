// A small graduate in a gown, used by the procession, the stands and the campus.
// PLACEHOLDER: a capsule body and a head. Owner: stream 6 (procession and figures).
"use client";

interface GownedFigureProps {
  position: [number, number, number];
  color?: string;
  /** The graduate's own figure is highlighted. */
  highlighted?: boolean;
}

export function GownedFigure({
  position,
  color = "#1d2236",
  highlighted = false,
}: GownedFigureProps) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <capsuleGeometry args={[0.25, 0.9, 4, 8]} />
        <meshStandardMaterial
          color={highlighted ? "#f5c542" : color}
          emissive={highlighted ? "#f5c542" : "#000000"}
          emissiveIntensity={highlighted ? 0.6 : 0}
        />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color="#c99a72" />
      </mesh>
    </group>
  );
}

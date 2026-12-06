// Station 4 (invitations): an open envelope with a gold seal; the invitation card rises out
// and its QR code glows. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Shape, type Group, type MeshStandardMaterial } from "three";
import { ClayMaterial, GlowMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import { loopProgress, type ModelProps } from "./model-props";

/** A small fixed QR-like pattern, 5 by 5 (1 = dark square). Decorative, not a real code. */
const qrPattern = [
  [1, 1, 0, 1, 1],
  [1, 0, 1, 0, 1],
  [0, 1, 1, 1, 0],
  [1, 0, 1, 0, 0],
  [1, 1, 0, 1, 1],
];
const qrCells = qrPattern.flatMap((row, rowIndex) =>
  row.flatMap((filled, columnIndex) => (filled ? [{ rowIndex, columnIndex }] : [])),
);
const cardLowY = 0.45;
const cardHighY = 1.0;

const easeInOut = (progress: number) => (1 - Math.cos(Math.PI * progress)) / 2;

export function Envelope({ accent }: ModelProps) {
  const cardRef = useRef<Group>(null);
  const qrSquares = useRef<MeshStandardMaterial[]>([]);
  const flapShape = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-0.75, 0);
    shape.lineTo(0.75, 0);
    shape.lineTo(0, 0.42);
    shape.closePath();
    return shape;
  }, []);

  useFrame(({ clock }) => {
    const progress = loopProgress(clock.elapsedTime, 4);
    const rise =
      progress < 0.35 ? progress / 0.35 : progress < 0.75 ? 1 : 1 - (progress - 0.75) / 0.25;
    const height = easeInOut(rise);
    if (cardRef.current) cardRef.current.position.y = cardLowY + (cardHighY - cardLowY) * height;
    for (const square of qrSquares.current) square.emissiveIntensity = 0.3 + height * 2;
  });

  return (
    <group rotation={[-0.2, 0, 0]} position={[0, 0, 0.05]}>
      <mesh position={[0, 0.5, -0.04]}>
        <boxGeometry args={[1.5, 1.0, 0.02]} />
        <ClayMaterial color={objectPalette.paperShade} />
      </mesh>
      <mesh position={[0, 0.998, -0.045]} rotation={[-0.25, 0, 0]}>
        <shapeGeometry args={[flapShape]} />
        <ClayMaterial color={objectPalette.paperShade} />
      </mesh>
      <mesh position={[0, 1.27, -0.12]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 24]} />
        <GoldMaterial />
      </mesh>
      <group ref={cardRef} position={[0, cardLowY, 0]}>
        <mesh>
          <boxGeometry args={[1.3, 0.85, 0.015]} />
          <ClayMaterial color={objectPalette.white} />
        </mesh>
        <mesh position={[-0.25, 0.25, 0.01]}>
          <boxGeometry args={[0.6, 0.06, 0.005]} />
          <ClayMaterial color={accent} />
        </mesh>
        {qrCells.map(({ rowIndex, columnIndex }, index) => (
          <mesh
            key={`${rowIndex}-${columnIndex}`}
            position={[0.3 + columnIndex * 0.06, 0.24 - rowIndex * 0.06, 0.01]}
          >
            <boxGeometry args={[0.05, 0.05, 0.005]} />
            <GlowMaterial
              color={objectPalette.gold}
              ref={(square) => {
                if (square) qrSquares.current[index] = square;
              }}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.31, 0.04]}>
        <boxGeometry args={[1.5, 0.62, 0.02]} />
        <ClayMaterial color={objectPalette.paper} />
      </mesh>
    </group>
  );
}

// The four stadium gates from data/seating-layout.json: a lit arch with the gate number, so
// people can match the gate on their card to the model. Feature 11 (and 9, 18).
// Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import type { SeatingLayoutFile } from "@/contracts/data-files";

interface GatesProps {
  gates: SeatingLayoutFile["gates"];
  /** The gate on the graduate's card glows gold. */
  highlightGateId?: number;
  nightGlow: number;
}

const archWidth = 6;
const archHeight = 5;

export function Gates({ gates, highlightGateId, nightGlow }: GatesProps) {
  const signs = useMemo(() => new Map(gates.map((gate) => [gate.id, makeSign(gate.id)])), [gates]);
  useEffect(() => () => signs.forEach((sign) => sign.dispose()), [signs]);

  return (
    <group>
      {gates.map((gate) => {
        const [x, z] = gate.position;
        const facing = Math.atan2(-x, -z);
        const isYours = gate.id === highlightGateId;
        const color = isYours ? "#f5c542" : "#3fae6a";
        return (
          <group key={gate.id} position={[x, 0, z]} rotation={[0, facing, 0]}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[(side * archWidth) / 2, archHeight / 2, 0]} castShadow>
                <boxGeometry args={[0.6, archHeight, 0.6]} />
                <meshStandardMaterial color="#e7e2d6" />
              </mesh>
            ))}
            <mesh position={[0, archHeight + 0.4, 0]}>
              <boxGeometry args={[archWidth + 0.6, 0.8, 0.7]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.3 + nightGlow * (isYours ? 2.2 : 1)}
              />
            </mesh>
            {[0, Math.PI].map((turn) => (
              <mesh key={turn} position={[0, archHeight + 2, 0]} rotation={[0, turn, 0]}>
                <planeGeometry args={[2.4, 2.4]} />
                <meshBasicMaterial map={signs.get(gate.id)} transparent toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

/** A round sign with the gate number. */
function makeSign(gateId: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#0b3d2a";
    context.beginPath();
    context.arc(64, 64, 60, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ffffff";
    context.font = "700 76px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(gateId), 64, 70);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

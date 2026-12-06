// The ground of the stadium: the striped football field, the grass infield, the red running
// track with its lane lines, and the apron up to the stands. Sizes come from the seating
// layout (field) and stadium-shape.ts (track). Feature 11. Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { layFlat, ovalLine, ovalShape } from "./oval-shapes";
import { palette, stands, track, trackOuterRadius } from "./stadium-shape";

interface FieldAndTrackProps {
  field: { length: number; width: number };
}

export function FieldAndTrack({ field }: FieldAndTrackProps) {
  const shapes = useMemo(() => {
    const ring = ovalShape(trackOuterRadius);
    ring.holes.push(ovalShape(track.innerRadius));
    const laneLines = Array.from({ length: track.laneCount + 1 }, (_, lane) =>
      ovalLine(track.innerRadius + lane * track.laneWidth),
    );
    return {
      apron: ovalShape(stands.frontRadius),
      infield: ovalShape(track.innerRadius),
      ring,
      laneLines,
      fieldTexture: makeFieldTexture(),
    };
  }, []);

  useEffect(
    () => () => {
      shapes.laneLines.forEach((line) => line.dispose());
      shapes.fieldTexture.dispose();
    },
    [shapes],
  );

  return (
    <group>
      <mesh rotation={layFlat} position={[0, -0.02, 0]} receiveShadow>
        <shapeGeometry args={[shapes.apron, 64]} />
        <meshStandardMaterial color={palette.concrete} roughness={0.95} />
      </mesh>
      <mesh rotation={layFlat} position={[0, 0, 0]} receiveShadow>
        <shapeGeometry args={[shapes.infield, 64]} />
        <meshStandardMaterial color={palette.grass} roughness={0.95} />
      </mesh>
      <mesh rotation={layFlat} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[field.length, field.width]} />
        <meshStandardMaterial map={shapes.fieldTexture} roughness={0.9} />
      </mesh>
      <mesh rotation={layFlat} position={[0, 0.005, 0]} receiveShadow>
        <shapeGeometry args={[shapes.ring, 64]} />
        <meshStandardMaterial color={palette.trackRed} roughness={0.9} />
      </mesh>
      {shapes.laneLines.map((line, lane) => (
        <lineLoop key={lane} geometry={line} position={[0, 0.03, 0]}>
          <lineBasicMaterial color={palette.laneLine} transparent opacity={0.7} />
        </lineLoop>
      ))}
    </group>
  );
}

/** Mowing stripes and the white pitch lines, painted once on a canvas. */
function makeFieldTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1050;
  canvas.height = 680;
  const context = canvas.getContext("2d");
  if (context) {
    const stripes = 14;
    for (let stripe = 0; stripe < stripes; stripe += 1) {
      context.fillStyle = stripe % 2 === 0 ? palette.grass : palette.grassStripe;
      context.fillRect(
        (stripe * canvas.width) / stripes,
        0,
        canvas.width / stripes + 1,
        canvas.height,
      );
    }
    context.strokeStyle = "rgba(255,255,255,0.75)";
    context.lineWidth = 5;
    context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    context.beginPath();
    context.moveTo(canvas.width / 2, 10);
    context.lineTo(canvas.width / 2, canvas.height - 10);
    context.stroke();
    context.beginPath();
    context.arc(canvas.width / 2, canvas.height / 2, 91, 0, Math.PI * 2);
    context.stroke();
    context.strokeRect(10, canvas.height / 2 - 201, 165, 402);
    context.strokeRect(canvas.width - 175, canvas.height / 2 - 201, 165, 402);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

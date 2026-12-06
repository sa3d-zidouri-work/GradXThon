// Paper confetti fired from both bottom corners, fluttering down in the college colors and
// gold. Feature 8 (celebration per station). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, DoubleSide, type InstancedMesh, Object3D, PlaneGeometry } from "three";
import { between, pickOne, seededRandom } from "./random";

const GRAVITY = 9;
const AIR_DRAG = 1.2;

interface ConfettiProps {
  count: number;
  seed: number;
  colors: string[];
}

interface Piece {
  position: [number, number, number];
  velocity: [number, number, number];
  spin: [number, number, number];
  flutter: number;
}

function firePieces(count: number, seed: number, width: number, height: number): Piece[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const fromRight = index % 2 === 0 ? 1 : -1;
    return {
      position: [fromRight * (width / 2 + 0.5), -height / 2 - 0.5, between(random, -4, 4)],
      velocity: [
        -fromRight * between(random, 4, width * 0.9),
        between(random, height * 0.9, height * 1.6),
        between(random, -2, 2),
      ],
      spin: [between(random, -9, 9), between(random, -9, 9), between(random, -9, 9)],
      flutter: between(random, 0, Math.PI * 2),
    };
  });
}

export function Confetti({ count, seed, colors }: ConfettiProps) {
  const mesh = useRef<InstancedMesh>(null);
  const { viewport } = useThree();
  const geometry = useMemo(() => new PlaneGeometry(0.22, 0.36), []);
  const pieces = useMemo(
    () => firePieces(count, seed, viewport.width, viewport.height),
    [count, seed, viewport.width, viewport.height],
  );
  const pose = useMemo(() => new Object3D(), []);
  const elapsed = useRef(0);

  useEffect(() => {
    const paper = mesh.current;
    if (!paper) return;
    const random = seededRandom(seed + 2);
    for (let index = 0; index < count; index++) {
      paper.setColorAt(index, new Color(pickOne(random, colors)));
    }
    if (paper.instanceColor) paper.instanceColor.needsUpdate = true;
  }, [count, seed, colors]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const paper = mesh.current;
    if (!paper) return;
    const step = Math.min(delta, 0.05);
    elapsed.current += step;
    const drag = Math.exp(-AIR_DRAG * step);
    pieces.forEach((piece, index) => {
      const [vx, vy, vz] = piece.velocity;
      piece.velocity = [vx * drag, (vy - GRAVITY * step) * drag, vz * drag];
      const sway = Math.sin(elapsed.current * 5 + piece.flutter) * 0.04;
      piece.position = [
        piece.position[0] + piece.velocity[0] * step + sway,
        piece.position[1] + piece.velocity[1] * step,
        piece.position[2] + piece.velocity[2] * step,
      ];
      pose.position.set(...piece.position);
      pose.rotation.set(
        piece.spin[0] * elapsed.current,
        piece.spin[1] * elapsed.current,
        piece.spin[2] * elapsed.current,
      );
      pose.updateMatrix();
      paper.setMatrixAt(index, pose.matrix);
    });
    paper.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshBasicMaterial side={DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

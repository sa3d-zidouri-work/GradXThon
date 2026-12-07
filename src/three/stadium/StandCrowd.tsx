// Families and guests in the stands (the bowl and the main stand's upper tier): thousands of
// small seated figures (white thobes, black abayas, a few colors) that fill the rows in a
// scattered order as the gates open, following the living clock's crowd level. One instanced
// draw call.
// Feature 44 (living clock). Owner: stream 5 (3D stadium and world).
"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, type InstancedMesh, Object3D } from "three";
import { upperTierSeats } from "@/three/parts/main-stand/main-stand-shape";
import { pointsAlongOval } from "./oval-path";
import { halfStraight, stands } from "./stadium-shape";
import { rowSeat } from "./stand-geometry";

interface StandCrowdProps {
  /** 0 = empty stands, 1 = full. */
  level: number;
  /** Meters between neighbors; wider spacing means fewer figures on light tiers. */
  spacing: number;
}

const clothes = ["#f4f1ea", "#f4f1ea", "#ece8de", "#16161c", "#1f1d24", "#2b4a7a", "#7a2b3a"];

export function StandCrowd({ level, spacing }: StandCrowdProps) {
  const seats = useMemo(() => crowdSeats(spacing), [spacing]);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const placer = new Object3D();
    const color = new Color();
    seats.forEach((seat, index) => {
      placer.position.set(seat[0], seat[1], seat[2]);
      placer.updateMatrix();
      mesh.current?.setMatrixAt(index, placer.matrix);
      mesh.current?.setColorAt(index, color.set(clothes[hash(index * 7) % clothes.length]));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [seats]);

  useLayoutEffect(() => {
    if (mesh.current) mesh.current.count = Math.round(seats.length * level);
  }, [seats, level]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, seats.length]} visible={level > 0}>
      <capsuleGeometry args={[0.2, 0.45, 2, 6]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

/**
 * Every spectator spot, row by row in the bowl and then the main stand's upper tier, shuffled
 * so a partial crowd looks scattered.
 */
function crowdSeats(spacing: number): [number, number, number][] {
  const seats: [number, number, number][] = upperTierSeats(spacing);
  for (let row = 0; row < stands.rows; row += 1) {
    const { out, height } = rowSeat(stands, row);
    const radius = stands.frontRadius + out;
    for (const point of pointsAlongOval(halfStraight, radius, spacing)) {
      seats.push([point.x, height + 0.45, point.z]);
    }
  }
  return seats
    .map((seat, index) => ({ seat, order: hash(index) }))
    .sort((first, second) => first.order - second.order)
    .map(({ seat }) => seat);
}

/** A small integer hash, so the crowd looks random but is the same on every visit. */
function hash(value: number): number {
  let mixed = value ^ 61 ^ (value >>> 16);
  mixed = Math.imul(mixed, 0x27d4eb2d);
  return (mixed ^ (mixed >>> 15)) >>> 0;
}

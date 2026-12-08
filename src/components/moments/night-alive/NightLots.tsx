// The parking lots through the night: each lot's ground warms from dark to amber as it
// fills, its painted spaces take cars row by row, and they empty again as families drive
// home. The graduate's own lot is outlined in gold. All cars of all lots are one instanced
// draw call, updated once per simulated minute. Part of "the whole night, alive"
// (feature 21). Owner: stream 4 (moments, sharing and offline).
"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, type InstancedMesh, type MeshBasicMaterial, Object3D } from "three";
import type { JourneyData } from "@/contracts/domain";
import { groundShape } from "@/three/campus/ground-geometry";
import { minute } from "./night-rates";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { nightLook } from "./night-look";
import { parkingSpaces } from "./lot-occupancy";

interface NightLotsProps {
  data: JourneyData;
  night: NightAlive;
  clock: NightClock;
  yourLotId: string | null;
  /** Draw every n-th parking space (1 = every car). */
  carStride: number;
}

const placer = new Object3D();
const [emptyColor, fullColor] = [new Color(nightLook.lotEmpty), new Color(nightLook.lotFull)];

export function NightLots({ data, night, clock, yourLotId, carStride }: NightLotsProps) {
  const lots = useMemo(
    () =>
      data.parking.lots
        .filter((lot) => lot.polygon.length >= 3)
        .map((lot) => ({
          lot,
          shape: groundShape(lot.polygon),
          outline: [...lot.polygon, lot.polygon[0]].map(
            ([x, z]) => [x, 0.4, z] as [number, number, number],
          ),
          spaces: parkingSpaces(lot).filter((_, index) => index % carStride === 0),
        })),
    [data, carStride],
  );
  const totalSpaces = lots.reduce((sum, { spaces }) => sum + spaces.length, 0);
  const cars = useRef<InstancedMesh>(null);
  const grounds = useRef<(MeshBasicMaterial | null)[]>([]);
  const shownMinute = useRef<number | null>(null);

  useLayoutEffect(() => {
    const color = new Color();
    let slot = 0;
    for (const { spaces } of lots) {
      spaces.forEach((_, index) => {
        const paint = nightLook.carColors[(index * 7 + slot) % nightLook.carColors.length];
        cars.current?.setColorAt(slot++, color.set(paint));
      });
    }
    if (cars.current?.instanceColor) cars.current.instanceColor.needsUpdate = true;
    shownMinute.current = null;
  }, [lots]);

  useFrame(() => {
    const thisMinute = Math.floor(clock.moment / minute);
    if (!cars.current || thisMinute === shownMinute.current) return;
    shownMinute.current = thisMinute;
    const fills = night.lots.fillsAt(clock.moment);
    let slot = 0;
    lots.forEach(({ lot, spaces }, lotIndex) => {
      const fill = fills.get(lot.id) ?? 0;
      grounds.current[lotIndex]?.color.lerpColors(emptyColor, fullColor, fill * fill * 0.7);
      const parked = Math.round(fill * spaces.length);
      spaces.forEach((space, index) => {
        placer.position.set(space.x, 0.75, space.z);
        placer.rotation.set(0, space.heading, 0);
        placer.scale.setScalar(index < parked ? 1 : 0);
        placer.updateMatrix();
        cars.current?.setMatrixAt(slot++, placer.matrix);
      });
    });
    cars.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {lots.map(({ lot, shape, outline }, lotIndex) => {
        const isYours = lot.id === yourLotId;
        return (
          <group key={lot.id}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
              <shapeGeometry args={[shape]} />
              <meshBasicMaterial
                ref={(material) => {
                  grounds.current[lotIndex] = material;
                }}
                color={nightLook.lotEmpty}
              />
            </mesh>
            <Line
              points={outline}
              color={isYours ? nightLook.gold : nightLook.lotEdge}
              lineWidth={isYours ? 3 : 1}
              transparent
              opacity={isYours ? 1 : 0.8}
            />
          </group>
        );
      })}
      <instancedMesh
        ref={cars}
        args={[undefined, undefined, totalSpaces]}
        frustumCulled={false}
        key={totalSpaces}
      >
        <boxGeometry args={[1.9, 1.4, 4.4]} />
        <meshStandardMaterial roughness={0.45} metalness={0.4} />
      </instancedMesh>
    </group>
  );
}

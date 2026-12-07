// The bus lines and the whole fleet: each line of bus-lines.json as a thin ribbon in its own
// color (the graduate's line wider and brighter), and every bus driving its loop on the
// night's clock, lit up when it carries people and dark when it runs empty or waits at the
// stadium point. One instanced draw call for the buses, one point cloud for their glow.
// Part of "the whole night, alive" (features 20, 24). Owner: stream 4 (moments).
"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, type InstancedMesh, Object3D } from "three";
import type { JourneyData } from "@/contracts/domain";
import { ribbonGeometry } from "@/three/campus/ground-geometry";
import { placeBus } from "./bus-service";
import { cameraDistance } from "./camera-distance";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { dotSize } from "./night-look";
import { newSpot } from "./path-track";
import { useGlowPoints } from "./use-glow-points";

interface NightBusesProps {
  data: JourneyData;
  night: NightAlive;
  clock: NightClock;
  yourLineId: string | null;
}

type BusLine = JourneyData["busLines"]["lines"][number];

function LineRibbon({ line, layer, isYours }: { line: BusLine; layer: number; isYours: boolean }) {
  const geometry = useMemo(() => ribbonGeometry(line.path, isYours ? 7 : 3.5), [line, isYours]);
  return (
    <mesh geometry={geometry} position={[0, 0.2 + layer * 0.03, 0]}>
      <meshBasicMaterial
        color={line.color}
        transparent
        opacity={isYours ? 0.95 : 0.45}
        toneMapped={false}
      />
    </mesh>
  );
}

const placer = new Object3D();
const spot = newSpot();
const state = { moving: false, loaded: false };

export function NightBuses({ data, night, clock, yourLineId }: NightBusesProps) {
  const { runs } = night.buses;
  const bodies = useRef<InstancedMesh>(null);
  const colors = useMemo(() => {
    const byLine = new Map(data.busLines.lines.map((line) => [line.id, new Color(line.color)]));
    return runs.map((run) => byLine.get(run.lineId) ?? new Color("#ffffff"));
  }, [data, runs]);
  const glow = useGlowPoints(runs.length);

  useLayoutEffect(() => {
    colors.forEach((color, index) => bodies.current?.setColorAt(index, color));
    if (bodies.current?.instanceColor) bodies.current.instanceColor.needsUpdate = true;
  }, [colors]);

  useFrame(({ camera, controls }) => {
    if (!bodies.current) return;
    runs.forEach((run, index) => {
      placeBus(night.buses, run, clock.moment, spot, state);
      placer.position.set(spot.x, 1.7, spot.z);
      placer.rotation.set(0, spot.heading, 0);
      placer.updateMatrix();
      bodies.current?.setMatrixAt(index, placer.matrix);
      const light = state.loaded ? 1.6 : state.moving ? 0.7 : 0.3;
      glow.place(index, spot.x, 4, spot.z, colors[index], light);
    });
    bodies.current.instanceMatrix.needsUpdate = true;
    glow.commit(dotSize(cameraDistance(camera, controls)) * 1.7);
  });

  return (
    <group>
      {data.busLines.lines.map((line, layer) => (
        <LineRibbon key={line.id} line={line} layer={layer} isYours={line.id === yourLineId} />
      ))}
      <instancedMesh ref={bodies} args={[undefined, undefined, runs.length]} frustumCulled={false}>
        <boxGeometry args={[2.6, 3.2, 12]} />
        <meshStandardMaterial roughness={0.5} emissive="#fff3d0" emissiveIntensity={0.25} />
      </instancedMesh>
      <primitive object={glow.points} />
    </group>
  );
}

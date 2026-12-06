// The exit crowd as thousands of small lights, one per group of people, colored by college
// (yours in gold): streaming out of the exits, posing at the meeting points, queuing at the
// bus stops and riding away. Feature 23. Owner: stream 7 (campus, buses and exit).
"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, Object3D, type InstancedMesh } from "three";
import type { ExitSimulation } from "./exit-simulation";
import type { SimulationClock } from "./simulation-clock";
import { queueSpot, walkerState, walkingSpot } from "./walker-position";

interface ExitCrowdProps {
  simulation: ExitSimulation;
  clock: SimulationClock;
  colorOf: (collegeCode: string) => string;
  yourCollegeCode: string;
}

const spot = new Object3D();

export function ExitCrowd({ simulation, clock, colorOf, yourCollegeCode }: ExitCrowdProps) {
  const mesh = useRef<InstancedMesh>(null);
  const { walkers } = simulation;
  const lanes = useMemo(
    () => walkers.map((_, index) => (((index * 0.618) % 1) - 0.5) * 7),
    [walkers],
  );

  useLayoutEffect(() => {
    walkers.forEach((walker, index) => {
      const isYours = walker.collegeCode === yourCollegeCode;
      mesh.current?.setColorAt(index, new Color(isYours ? "#f5c542" : colorOf(walker.collegeCode)));
    });
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [walkers, colorOf, yourCollegeCode]);

  useFrame((_, delta) => {
    clock.advance(delta, simulation.startsAt, simulation.endsAt);
    if (!mesh.current) return;
    const moment = clock.moment;
    const waitingAtStop = new Map<string, number>();
    walkers.forEach((walker, index) => {
      const state = walkerState(walker, moment);
      let at = walker.path[0];
      if (state === "walking") at = walkingSpot(walker, moment, lanes[index]);
      if (state === "waiting") {
        const place = waitingAtStop.get(walker.stopId) ?? 0;
        waitingAtStop.set(walker.stopId, place + 1);
        at = queueSpot(walker.path.at(-1) ?? at, place);
      }
      spot.position.set(at[0], 1.2, at[1]);
      spot.scale.setScalar(state === "walking" || state === "waiting" ? 1 : 0);
      spot.updateMatrix();
      mesh.current?.setMatrixAt(index, spot.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, walkers.length]} frustumCulled={false}>
      <sphereGeometry args={[1.3, 8, 6]} />
      <meshStandardMaterial emissive="#ffffff" emissiveIntensity={0.25} />
    </instancedMesh>
  );
}

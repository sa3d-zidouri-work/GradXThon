// Light pillars over the living night: one over each stadium gate that rises with the crowd
// passing through it (families walking in before the ceremony, out after it), the
// graduate's own gate in gold, and a gold pillar that follows the graduate everywhere and
// grows as the camera climbs, so they can always find themselves. Reuses the stadium's
// light pillar (stream 5). Part of "the whole night, alive" (features 13, 18, 22).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { JourneyData } from "@/contracts/domain";
import { LightPillar } from "@/three/stadium/LightPillar";
import { cameraDistance } from "./camera-distance";
import { countBy, type NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { nightLook } from "./night-look";
import { minute } from "./night-rates";
import { tripStartsAt } from "./trip";
import { newYourSpot, placeYou } from "./your-spot";

interface NightBeaconsProps {
  data: JourneyData;
  night: NightAlive;
  clock: NightClock;
  yourGateId: number | null;
}

/** A gate's pillar shows the crowd that passed it in the last this-many minutes. */
const flowWindow = 10 * minute;
const sorted = (values: number[]) => [...values].sort((a, b) => a - b);

function useGateFlows(night: NightAlive, gateIds: number[]) {
  return useMemo(() => {
    const passes = gateIds.map((gateId) =>
      sorted([
        ...night.guests.filter((trip) => trip.gateId === gateId).map((trip) => trip.goneAt),
        ...night.exits.filter((trip) => trip.gateId === gateId).map(tripStartsAt),
      ]),
    );
    const flowAt = (index: number, moment: number) =>
      countBy(passes[index], moment) - countBy(passes[index], moment - flowWindow);
    let busiest = 1;
    for (let moment = night.window.from; moment < night.window.to; moment += 5 * minute) {
      gateIds.forEach((_, index) => (busiest = Math.max(busiest, flowAt(index, moment))));
    }
    return { flowAt, busiest };
  }, [night, gateIds]);
}

const you = newYourSpot();
/** Closer than this (meters), the graduate's pillar steps aside for their figure. */
const closeUp = 140;

export function NightBeacons({ data, night, clock, yourGateId }: NightBeaconsProps) {
  const gates = data.seating.gates;
  const gateIds = useMemo(() => gates.map((gate) => gate.id), [gates]);
  const flows = useGateFlows(night, gateIds);
  const pillars = useRef<(Group | null)[]>([]);
  const yourPillar = useRef<Group>(null);

  useFrame(({ camera, controls }) => {
    gateIds.forEach((gateId, index) => {
      const share = flows.flowAt(index, clock.moment) / flows.busiest;
      const lift = gateId === yourGateId ? Math.max(share, 0.5) : share;
      pillars.current[index]?.scale.set(1.5, 0.3 + 1.3 * lift, 1.5);
    });
    if (!yourPillar.current || !night.you) return;
    placeYou(night.you, night.procession, clock.moment, you);
    const distance = cameraDistance(camera, controls);
    const size = Math.min(Math.max(distance / 260, 0.5), 6);
    // Up close the gold figure carries its own beacon; the pillar would only hide it.
    yourPillar.current.visible = you.activity !== null && distance > closeUp;
    yourPillar.current.position.set(you.x, you.y, you.z);
    yourPillar.current.scale.set(size, size * 1.6, size);
  });

  return (
    <group>
      {gates.map((gate, index) => (
        <group
          key={gate.id}
          ref={(group) => {
            pillars.current[index] = group;
          }}
          position={[gate.position[0], 0, gate.position[1]]}
        >
          <LightPillar
            position={[0, 0]}
            color={gate.id === yourGateId ? nightLook.gold : nightLook.gateBeam}
          />
        </group>
      ))}
      <group ref={yourPillar}>
        <LightPillar position={[0, 0]} height={50} />
      </group>
    </group>
  );
}

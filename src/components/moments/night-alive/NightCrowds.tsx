// Everyone on foot through the night as moving lights: families in warm white walking from
// their lots to the bus stops and from the stadium points to the gates, graduates in their
// college colors walking from their buildings to their chairs, and after the procession
// everybody streaming out to the meeting plazas and queuing for the buses home.
// One point cloud for all of them. Part of "the whole night, alive" (features 18, 22, 23).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { Color } from "three";
import type { JourneyData } from "@/contracts/domain";
import { cameraDistance } from "./camera-distance";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { dotSize, nightLook } from "./night-look";
import { newSpot } from "./path-track";
import { placeTrip } from "./trip";
import { useGlowPoints } from "./use-glow-points";

interface NightCrowdsProps {
  data: JourneyData;
  night: NightAlive;
  clock: NightClock;
}

const spot = newSpot();
/** Lights float this high, over the heads of the crowd. */
const lightHeight = 2.5;

export function NightCrowds({ data, night, clock }: NightCrowdsProps) {
  const trips = useMemo(() => [...night.guests, ...night.graduates, ...night.exits], [night]);
  const colors = useMemo(() => {
    const guest = new Color(nightLook.guests);
    const byCollege = new Map(
      data.colleges.map((college) => [college.code, new Color(college.color)]),
    );
    return trips.map((trip) => (trip.collegeCode && byCollege.get(trip.collegeCode)) || guest);
  }, [data, trips]);
  const glow = useGlowPoints(trips.length);

  useFrame(({ camera, controls }) => {
    trips.forEach((trip, index) => {
      if (placeTrip(trip, clock.moment, spot)) {
        glow.place(index, spot.x, lightHeight, spot.z, colors[index], trip.collegeCode ? 1.5 : 1);
      } else glow.hide(index);
    });
    glow.commit(dotSize(cameraDistance(camera, controls)));
  });

  return <primitive object={glow.points} />;
}

// The campus roads alive with cars: white headlights one way and red tail lights the other,
// thick while families drive in and while they drive home, almost empty during the
// ceremony. One point cloud. Part of "the whole night, alive" (features 21, 49).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { Color } from "three";
import type { JourneyData } from "@/contracts/domain";
import { cameraDistance } from "./camera-distance";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { dotSize } from "./night-look";
import { newSpot } from "./path-track";
import { buildTraffic, placeCar, trafficAt } from "./road-traffic";
import { useGlowPoints } from "./use-glow-points";

const [headlights, taillights] = [new Color("#fff1d0"), new Color("#ff3b2f")];
const spot = newSpot();

export function NightTraffic({
  data,
  night,
  clock,
}: {
  data: JourneyData;
  night: NightAlive;
  clock: NightClock;
}) {
  const cars = useMemo(() => buildTraffic(data), [data]);
  const glow = useGlowPoints(cars.length);

  useFrame(({ camera, controls }) => {
    const traffic = trafficAt(night, clock.moment);
    cars.forEach((car, index) => {
      if (placeCar(car, clock.moment, traffic, spot)) {
        glow.place(index, spot.x, 1.2, spot.z, car.direction === 1 ? headlights : taillights, 1.2);
      } else glow.hide(index);
    });
    glow.commit(dotSize(cameraDistance(camera, controls)) * 0.7);
  });

  return <primitive object={glow.points} />;
}

// The living night's 3D world, in the shared canvas (stream 5: device tiers, lights, bloom):
// the campus at night, its lots and buses, the stadium with its stands filling and the
// show lights following the ceremony, the class in gowns, everyone on foot as moving
// lights, light pillars over the gates, the graduate's gold route and the film camera.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { useMemo, useState } from "react";
import type { JourneyData } from "@/contracts/domain";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import type { ScreenMessage } from "@/three/stadium/screen-feed";
import { Stadium } from "@/three/stadium/Stadium";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { WorldSettingsProvider, type WorldLighting } from "@/three/world/world-settings";
import { CinematicCamera } from "./CinematicCamera";
import { GoldRoute } from "./GoldRoute";
import { buildCameraKeys, cameraAt } from "./night-camera";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { NightBeacons } from "./NightBeacons";
import { NightBuses } from "./NightBuses";
import { NightCampus } from "./NightCampus";
import { NightCrowds } from "./NightCrowds";
import { NightGraduates } from "./NightGraduates";
import { NightLabelTracker } from "./NightLabels";
import { NightLots } from "./NightLots";
import { NightSky } from "./NightSky";
import { NightTraffic } from "./NightTraffic";
import { StadiumGlow } from "./StadiumGlow";

interface NightWorldProps {
  data: JourneyData;
  night: NightAlive;
  clock: NightClock;
  tier: DeviceTier;
  /** The stadium's show and stands at this moment (night is always full). */
  lighting: Omit<WorldLighting, "night">;
  screenMessage?: ScreenMessage;
  isFilming: boolean;
  places: {
    lotId: string | null;
    lineId: string | null;
    gateId: number | null;
    collegeCode: string;
  };
  labels: Parameters<typeof NightLabelTracker>[0];
}

export function NightWorld(props: NightWorldProps) {
  const { data, night, clock, tier, lighting, places } = props;
  const keys = useMemo(() => buildCameraKeys(data, night), [data, night]);
  const [firstShot] = useState<CameraShot>(() => {
    const { position, target } = cameraAt(keys, clock.moment, 1);
    return { id: "night-alive", position, target, fov: 42 };
  });
  const isFull = tier === "full";
  const location = data.campus.origin ?? data.prayer.location;

  return (
    // The shared sky's stars sit around the stadium; this world brings its own, so the
    // shared canvas is told it is not night and the stadium below is told it is.
    <WorldCanvas shot={firstShot} tier={tier} lighting={{ ...lighting, night: 0 }}>
      <NightSky clock={clock} latitude={location.latitude} longitude={location.longitude} />
      <NightCampus data={data} />
      <NightLots
        data={data}
        night={night}
        clock={clock}
        yourLotId={places.lotId}
        carStride={isFull ? 1 : 3}
      />
      <NightTraffic data={data} night={night} clock={clock} />
      <NightBuses data={data} night={night} clock={clock} yourLineId={places.lineId} />
      <WorldSettingsProvider value={{ tier, lighting: { ...lighting, night: 1 } }}>
        <Stadium
          data={data}
          highlightCollegeCode={places.collegeCode}
          highlightGateId={places.gateId ?? undefined}
          screenMessage={props.screenMessage}
        />
      </WorldSettingsProvider>
      <StadiumGlow show={lighting.show} radius={night.ring.radiusX} />
      <NightGraduates night={night} clock={clock} stride={isFull ? 1 : 3} />
      <NightCrowds data={data} night={night} clock={clock} />
      <NightBeacons data={data} night={night} clock={clock} yourGateId={places.gateId} />
      <GoldRoute night={night} clock={clock} />
      <CinematicCamera keys={keys} clock={clock} isFilming={props.isFilming} />
      <NightLabelTracker {...props.labels} />
    </WorldCanvas>
  );
}

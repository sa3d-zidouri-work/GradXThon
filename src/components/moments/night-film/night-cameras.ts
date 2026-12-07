// Where the night film's camera looks and what the blueprint lights up in each shot: an
// establishing view high over the whole night, each shot framed on its own path at the
// angle its station page uses, and a final view of the whole route with the lot, the bus
// line, the seat and the march all lit together. Part of "your night in a minute".
// Owner: stream 4 (moments, sharing and offline).
import { frameGround, type BlueprintCamera } from "@/components/blueprint/blueprint-camera";
import { stationFocus, type BlueprintFocus } from "@/components/blueprint/blueprint-focus";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { NightShot } from "./night-script";

export interface NightViews {
  cameras: BlueprintCamera[];
  focuses: BlueprintFocus[];
}

export function nightViews(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  shots: NightShot[],
): NightViews {
  const focusOf = (stationId: string) => stationFocus(data, profile, graduate, stationId);
  const shotFocuses = shots.map((shot) => focusOf(shot.stationId));
  const whole = frameGround(
    shots.flatMap((shot) => shot.path),
    { tilt: 24, spin: -8, padding: 0.2 },
  );
  const establishing = { ...whole, span: whole.span * 1.8, tilt: 8, spin: -32 };
  const shotCameras = shots.map((shot, index) =>
    frameGround(shot.path, {
      tilt: shotFocuses[index].camera.tilt,
      spin: shotFocuses[index].camera.spin,
      minSpan: 140,
      padding: 0.55,
    }),
  );
  const [parking, buses, seating, certificate] = ["parking", "buses", "seating", "certificate"].map(
    focusOf,
  );
  const wholeNight: BlueprintFocus = {
    ...seating,
    camera: whole,
    lotId: parking.lotId,
    lineId: buses.lineId,
    showsMarch: true,
    showsStage: true,
    pins: certificate.pins,
  };
  return {
    cameras: [establishing, ...shotCameras, whole],
    focuses: [
      { ...focusOf("graduation-status"), camera: establishing },
      ...shotFocuses,
      wholeNight,
    ],
  };
}

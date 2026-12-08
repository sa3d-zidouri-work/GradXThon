// Reads where the phone is and which way it faces, after the person taps to allow it (iPhone
// needs the tap; Android asks for location only). Feature 32. Owner: stream 7.
"use client";

import { useEffect, useState } from "react";
import type { LatLon } from "./compass-math";

interface OrientationWithCompass extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

type OrientationPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

export interface CompassReading {
  position: LatLon | null;
  /** Degrees clockwise from north that the top of the phone points to. */
  heading: number | null;
  /** True when the phone could not give a position. */
  locationFailed: boolean;
}

/** Asks for motion access where the browser needs a tap for it; call from a click. */
export async function allowCompass(): Promise<boolean> {
  const permission = (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission;
  if (!permission) return true;
  return (await permission()) === "granted";
}

export function useCompass(isOn: boolean): CompassReading {
  const [reading, setReading] = useState<CompassReading>({
    position: null,
    heading: null,
    locationFailed: false,
  });

  useEffect(() => {
    if (!isOn) return;
    const onTurn = (event: Event) => {
      const turn = event as OrientationWithCompass;
      const heading =
        turn.webkitCompassHeading ??
        (turn.absolute && turn.alpha !== null ? 360 - turn.alpha : null);
      if (heading !== null) setReading((current) => ({ ...current, heading }));
    };
    const turnEvent =
      "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(turnEvent, onTurn);
    const watch = navigator.geolocation?.watchPosition(
      ({ coords }) =>
        setReading((current) => ({
          ...current,
          position: { latitude: coords.latitude, longitude: coords.longitude },
        })),
      () => setReading((current) => ({ ...current, locationFailed: true })),
      { enableHighAccuracy: true },
    );
    return () => {
      window.removeEventListener(turnEvent, onTurn);
      if (watch !== undefined) navigator.geolocation.clearWatch(watch);
    };
  }, [isOn]);

  return reading;
}

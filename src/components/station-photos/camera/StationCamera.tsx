// Puts the in-app camera over the whole page when a graduate taps "take a photo": rendered at
// the end of the page body, so the station card's 3D tilt and carousel never move it, and
// faded out when it closes. Station snapshots feature (in-app camera).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { StationView } from "@/contracts/engine";
import type { PhotoPicker } from "../use-photo-picker";
import { CameraScreen } from "./CameraScreen";

const noChanges = () => () => {};

interface StationCameraProps {
  picker: PhotoPicker;
  station: Pick<StationView, "order" | "title">;
  now: number;
}

export function StationCamera({ picker, station, now }: StationCameraProps) {
  const { camera } = picker;
  // The page body exists only in the browser.
  const isInBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  if (!isInBrowser) return null;
  return createPortal(
    <AnimatePresence>
      {camera.isOpen && (
        <CameraScreen
          key="station-camera"
          station={station}
          now={now}
          onClose={camera.close}
          onUse={camera.keep}
          onPhoneCamera={camera.openPhoneCamera}
          onChoosePhoto={camera.choosePhoto}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}

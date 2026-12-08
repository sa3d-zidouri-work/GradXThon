// Taking or choosing the picture for a station's snapshot: the in-app camera inside the
// station's frame (or the phone's camera app where a browser can't open it), the photo
// library, or the stamp alone with no photo. The picture is made smaller and kept on the
// device; nothing is uploaded. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { type ChangeEvent, useRef, useState } from "react";
import { playStamp } from "@/components/moments/stride-sound";
import { canUseCamera } from "@/station-photos/camera-rules";
import { saveSnapshot } from "@/station-photos/snapshot-library";
import { shrinkPhoto } from "@/station-photos/shrink-photo";
import type { MySnapshot } from "@/station-photos/types";

export function usePhotoPicker(stationId: string, now: number, current: MySnapshot | null) {
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [couldNotRead, setCouldNotRead] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  /** One photo is read at a time: a second pick while one is read is ignored. */
  const isReading = useRef(false);

  const keep = async (photo: Blob | null) => {
    await saveSnapshot({ stationId, takenAt: now, photo, onWall: current?.onWall ?? false });
    playStamp();
  };

  const onPicked = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // picking the same file again still counts
    if (!file || isReading.current) return;
    isReading.current = true;
    setIsBusy(true);
    setCouldNotRead(false);
    try {
      await keep(await shrinkPhoto(file));
    } catch {
      setCouldNotRead(true);
    } finally {
      isReading.current = false;
      setIsBusy(false);
    }
  };

  return {
    isBusy,
    couldNotRead,
    takePhoto: () => (canUseCamera() ? setIsCameraOpen(true) : cameraInput.current?.click()),
    choosePhoto: () => libraryInput.current?.click(),
    stampOnly: () => keep(null),
    inputs: { cameraInput, libraryInput, onPicked },
    camera: {
      isOpen: isCameraOpen,
      close: () => setIsCameraOpen(false),
      keep: (photo: Blob) => {
        setIsCameraOpen(false);
        void keep(photo);
      },
      // Leaving the camera for another way: the click stays inside the graduate's tap.
      openPhoneCamera: () => {
        setIsCameraOpen(false);
        cameraInput.current?.click();
      },
      choosePhoto: () => {
        setIsCameraOpen(false);
        libraryInput.current?.click();
      },
    },
  };
}

export type PhotoPicker = ReturnType<typeof usePhotoPicker>;

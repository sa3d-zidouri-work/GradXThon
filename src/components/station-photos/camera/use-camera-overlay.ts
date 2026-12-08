// The station frame that lies over the live camera: drawn once in the story shape with a
// see-through window where the photo goes, and drawn again only when its words, the language,
// or the light or dark look change. Station snapshots feature (in-app camera).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useState } from "react";
import { useJourneyStore } from "@/state/journey-store";
import { drawCameraOverlay, type FrameWords } from "../frame/draw-frame";
import { releaseCanvas } from "../frame/canvas-to-file";
import { readFrameLook } from "../frame/frame-look";

export function useCameraOverlay(words: FrameWords): string | null {
  const [overlay, setOverlay] = useState<string | null>(null);
  const theme = useJourneyStore((state) => state.theme);
  const easyRead = useJourneyStore((state) => state.easyRead);
  // The screen redraws every second; the words themselves change only with the day.
  const wordsKey = JSON.stringify(words);

  useEffect(() => {
    let isCurrent = true;
    let url = "";
    (async () => {
      const look = await readFrameLook();
      const canvas = drawCameraOverlay(JSON.parse(wordsKey) as FrameWords, "story", look);
      const picture = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      releaseCanvas(canvas);
      if (!isCurrent || !picture) return;
      url = URL.createObjectURL(picture);
      setOverlay(url);
    })();
    return () => {
      isCurrent = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [wordsKey, theme, easyRead]);

  return overlay;
}

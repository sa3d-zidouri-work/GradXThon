// Frames one snapshot as a picture: draws it in the chosen shape whenever the photo, the
// language or the light or dark look changes, and hands back a link to show it and the file
// to share or save. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useState } from "react";
import type { StationView } from "@/contracts/engine";
import type { MySnapshot } from "@/station-photos/types";
import { useJourneyStore } from "@/state/journey-store";
import { drawFrame } from "./frame/draw-frame";
import type { FrameFormat } from "./frame/frame-layout";
import { readFrameLook } from "./frame/frame-look";
import { canvasToFile } from "./frame/canvas-to-file";
import { useFrameWords } from "./use-frame-words";

interface FramedSnapshot {
  url: string;
  file: File;
}

export function useFramedSnapshot(
  snapshot: MySnapshot | null,
  station: StationView,
  format: FrameFormat,
): FramedSnapshot | null {
  const [framed, setFramed] = useState<FramedSnapshot | null>(null);
  const { wordsFor } = useFrameWords();
  const theme = useJourneyStore((state) => state.theme);
  const easyRead = useJourneyStore((state) => state.easyRead);
  // The station view is rebuilt every second; only its id, number and title matter here.
  const { id, order, title } = station;

  useEffect(() => {
    if (!snapshot) return;
    let isCurrent = true;
    let url = "";
    (async () => {
      const [look, photo] = await Promise.all([
        readFrameLook(),
        snapshot.photo ? createImageBitmap(snapshot.photo) : null,
      ]);
      const words = wordsFor({ order, title }, snapshot.takenAt);
      let canvas: HTMLCanvasElement;
      try {
        canvas = drawFrame({ ...words, photo }, format, look);
      } finally {
        photo?.close();
      }
      const file = await canvasToFile(canvas, `${id}-${format}.jpg`);
      if (!isCurrent) return;
      url = URL.createObjectURL(file);
      setFramed({ url, file });
    })();
    return () => {
      isCurrent = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [snapshot, id, order, title, format, wordsFor, theme, easyRead]);

  return snapshot ? framed : null;
}

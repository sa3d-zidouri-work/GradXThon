// What the graduate watches while the search runs: first the selfie while the phone reads the
// face, then the album photos lighting up one by one, gold where you are. The match itself is
// instant; the sweep shows the work. Calm motion skips the sweep.
// Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import { useEffect, useState } from "react";
import { useCalmMotion } from "@/components/moments/use-calm-motion";
import { useT } from "@/i18n/use-t";
import type { PhotoMatch } from "@/photos/find-my-photos";
import type { PhotoIndex } from "@/photos/photo-index";
import { AlbumPhoto } from "./AlbumPhoto";
import { ModelProgressBar } from "./ModelProgressBar";
import { photoCount } from "./count-words";

const STEP_MS = 160;
const PAUSE_AT_END_MS = 700;

interface SearchProgressProps {
  phase: "reading" | "scanning";
  selfieUrl: string | null;
  album: PhotoIndex;
  matches: PhotoMatch[];
  onDone: () => void;
}

export function SearchProgress({ phase, selfieUrl, album, matches, onDone }: SearchProgressProps) {
  const t = useT();
  const calm = useCalmMotion();
  const [scanned, setScanned] = useState(0);
  const total = album.photos.length;

  useEffect(() => {
    if (phase !== "scanning") return;
    if (calm) return onDone();
    const timer = setInterval(() => setScanned((count) => count + 1), STEP_MS);
    const finish = setTimeout(onDone, total * STEP_MS + PAUSE_AT_END_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(finish);
    };
  }, [phase, calm, total, onDone]);

  return (
    <section
      aria-live="polite"
      className="flex flex-col items-center gap-4 rounded-3xl bg-brand-deep p-5 text-white"
    >
      {selfieUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- the selfie preview made on the device
        <img
          src={selfieUrl}
          alt=""
          className="size-24 rounded-full border-4 border-gold object-cover object-[center_25%] animate-beacon"
        />
      )}
      <p className="text-lg font-bold">
        {phase === "reading"
          ? t("photos.readingFace")
          : t("photos.searching", { photos: photoCount(t, total) })}
      </p>
      {phase === "reading" && <ModelProgressBar className="max-w-sm text-white" />}
      {phase === "scanning" && (
        <div className="grid w-full grid-cols-3 gap-1.5 sm:grid-cols-4">
          {album.photos.map((photo, i) => {
            const match = matches.find((entry) => entry.photo.id === photo.id);
            const reached = i < scanned;
            return (
              <AlbumPhoto
                key={photo.id}
                photo={photo}
                showAllFaces={i === scanned - 1}
                yourFace={reached ? match?.face.box : undefined}
                className={`rounded-lg transition duration-300 ${reached ? (match ? "opacity-100" : "opacity-35") : "opacity-70 blur-[1px]"}`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

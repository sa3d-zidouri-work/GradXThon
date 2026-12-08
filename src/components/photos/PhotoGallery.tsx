// The graduate's photos, surest first: each with your face ringed in gold and how sure the
// match is. Tapping a photo opens it full size. Feature: find all your photos.
// Owner: stream 11 (find my photos).
"use client";

import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/use-t";
import type { MatchStrength } from "@/photos/face-distance";
import type { PhotoMatch } from "@/photos/find-my-photos";
import { AlbumPhoto } from "./AlbumPhoto";

const strengthText = {
  sure: "photos.strengthSure",
  likely: "photos.strengthLikely",
} as const satisfies Record<MatchStrength, MessageKey>;

interface PhotoGalleryProps {
  matches: PhotoMatch[];
  onOpen: (match: PhotoMatch) => void;
}

export function PhotoGallery({ matches, onOpen }: PhotoGalleryProps) {
  const t = useT();
  if (matches.length === 0) {
    return (
      <p className="rounded-3xl bg-card p-5 text-center text-ink-quiet shadow-sm">
        {t("photos.foundNoneTip")}
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {matches.map((match, i) => (
        <li key={match.photo.id} className="animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
          <button
            type="button"
            onClick={() => onOpen(match)}
            className="group block w-full overflow-hidden rounded-2xl bg-card text-start shadow-sm transition hover:shadow-md"
          >
            <AlbumPhoto photo={match.photo} yourFace={match.face.box} />
            <span className="flex items-center justify-between gap-2 px-3 py-2">
              <span className="font-medium">{match.photo.caption}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${match.strength === "sure" ? "bg-green-soft text-green" : "bg-subtle text-ink-quiet"}`}
              >
                {t(strengthText[match.strength])}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

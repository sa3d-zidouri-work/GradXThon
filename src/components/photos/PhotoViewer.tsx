// One photo full size, with "احفظ الصورة" (share sheet or download) and "ليست أنا", which
// takes a wrong match out of your album. Feature: find all your photos.
// Owner: stream 11 (find my photos).
"use client";

import { Sheet } from "@/components/shell/Sheet";
import { shareOrDownload } from "@/components/share/save-or-share";
import type { PhotoMatch } from "@/photos/find-my-photos";
import { AlbumPhoto } from "./AlbumPhoto";
import { photosText } from "./photos-text";

interface PhotoViewerProps {
  match: PhotoMatch;
  onClose: () => void;
  onNotMe: () => void;
}

async function savePhoto(match: PhotoMatch) {
  const blob = await (await fetch(match.photo.src)).blob();
  const file = new File([blob], `${match.photo.id}.jpg`, { type: blob.type || "image/jpeg" });
  await shareOrDownload(file, match.photo.caption);
}

export function PhotoViewer({ match, onClose, onNotMe }: PhotoViewerProps) {
  return (
    <Sheet title={match.photo.caption} onClose={onClose}>
      <div className="flex flex-col gap-3 overflow-y-auto p-4">
        <AlbumPhoto photo={match.photo} yourFace={match.face.box} className="rounded-2xl" />
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => savePhoto(match)}
            className="h-12 rounded-2xl bg-brand font-bold text-on-brand"
          >
            {photosText.savePhoto}
          </button>
          <button
            type="button"
            onClick={onNotMe}
            className="h-12 rounded-2xl border border-line-strong bg-card font-bold"
          >
            {photosText.notMe}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

// Lets a visitor use their own event photos instead of the sample album: pick several photos,
// and the phone indexes their faces right there, with progress. The photos never leave the
// device. Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import { useState } from "react";
import { useT } from "@/i18n/use-t";
import type { PhotoIndex } from "@/photos/photo-index";
import { buildPhotoIndex, type PhotoToIndex } from "./build-photo-index";
import { pictureFromFile } from "./load-picture";

interface OwnPhotosPickerProps {
  onAlbum: (album: PhotoIndex) => void;
}

export function OwnPhotosPicker({ onAlbum }: OwnPhotosPickerProps) {
  const t = useT();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(false);

  const indexFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setFailed(false);
    setProgress({ done: 0, total: files.length });
    try {
      const photos = await Promise.all([...files].map(openPickedPhoto));
      const album = await buildPhotoIndex(t("photos.ownAlbumTitle"), photos, (done, total) =>
        setProgress({ done, total }),
      );
      onAlbum(album);
    } catch {
      setFailed(true);
    } finally {
      setProgress(null);
    }
  };

  if (progress) {
    return (
      <p aria-live="polite" className="text-sm font-medium text-brand">
        {t("photos.indexing", {
          done: Math.min(progress.done + 1, progress.total),
          total: progress.total,
        })}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <label className="cursor-pointer text-sm font-bold text-brand underline underline-offset-4">
        {t("photos.useOwnPhotos")}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(event) => indexFiles(event.target.files)}
        />
      </label>
      {failed && <p className="text-sm text-red">{t("photos.modelFailed")}</p>}
    </div>
  );
}

async function openPickedPhoto(file: File, i: number): Promise<PhotoToIndex> {
  const { canvas, previewUrl } = await pictureFromFile(file);
  return {
    id: `own-${i + 1}`,
    caption: file.name.replace(/\.[^.]+$/, ""),
    src: previewUrl,
    open: async () => canvas,
  };
}

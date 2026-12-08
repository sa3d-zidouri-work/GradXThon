// The organizer's work, step by step: index the event photos, read one reference face per
// graduate, then sort every face into the graduates' albums (one shot per graduate).
// Feature: find all your photos (organizer side). Owner: stream 11 (find my photos).
"use client";

import { useMemo, useState } from "react";
import { useJourneyData } from "@/i18n/use-journey-data";
import type { AlbumManifest } from "@/photos/album-manifest";
import type { PhotoIndex } from "@/photos/photo-index";
import { pickSelfieFace } from "@/photos/selfie-face";
import { sortIntoAlbums, type GraduateReference } from "@/photos/sort-into-albums";
import { buildPhotoIndex, type PhotoToIndex } from "./build-photo-index";
import { nameCast } from "./cast-names";
import { findFaces, type Picture } from "./face-model";
import { loadPicture, pictureFromFile } from "./load-picture";

export interface NamedReference extends GraduateReference {
  name: string;
  src: string;
}

interface ReferenceSource {
  studentId: string;
  name: string;
  src: string;
  open: () => Promise<Picture>;
}

export function useOrganizer() {
  const { graduates } = useJourneyData();
  const [index, setIndex] = useState<PhotoIndex | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number; faces: number } | null>(
    null,
  );
  const [references, setReferences] = useState<NamedReference[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);

  const sorted = useMemo(
    () => (index && references.length > 0 ? sortIntoAlbums(references, index) : null),
    [index, references],
  );

  const indexPhotos = async (title: string, photos: PhotoToIndex[]) => {
    setFailed(false);
    setProgress({ done: 0, total: photos.length, faces: 0 });
    try {
      setIndex(
        await buildPhotoIndex(title, photos, (done, total, faces) =>
          setProgress({ done, total, faces }),
        ),
      );
    } catch {
      setFailed(true);
    } finally {
      setProgress(null);
    }
  };

  const readReferences = async (sources: ReferenceSource[]) => {
    setFailed(false);
    try {
      const read = await Promise.all(
        sources.map(async (source) => ({
          source,
          selfie: pickSelfieFace(await findFaces(await source.open(), "selfie")),
        })),
      );
      setReferences(
        read.flatMap(({ source, selfie }) =>
          selfie.ok
            ? [
                {
                  graduateId: source.studentId,
                  name: source.name,
                  src: source.src,
                  fingerprint: selfie.face.fingerprint,
                },
              ]
            : [],
        ),
      );
      setSkipped(read.filter(({ selfie }) => !selfie.ok).map(({ source }) => source.name));
    } catch {
      setFailed(true);
    }
  };

  return {
    index,
    progress,
    references,
    skipped,
    sorted,
    failed,
    indexSample: (manifest: AlbumManifest) =>
      indexPhotos(
        manifest.title,
        manifest.photos.map((photo) => ({ ...photo, open: () => loadPicture(photo.src) })),
      ),
    indexFiles: async (title: string, files: File[]) =>
      indexPhotos(
        title,
        await Promise.all(
          files.map(async (file, i) => {
            const { canvas, previewUrl } = await pictureFromFile(file);
            return {
              id: `own-${i + 1}`,
              caption: file.name,
              src: previewUrl,
              open: async () => canvas,
            };
          }),
        ),
      ),
    takeSampleCast: (manifest: AlbumManifest) =>
      readReferences(
        nameCast(manifest.cast, graduates).map((member) => ({
          ...member,
          open: () => loadPicture(member.src),
        })),
      ),
    takeCastFiles: async (files: File[]) =>
      readReferences(
        await Promise.all(
          files.map(async (file) => {
            const { canvas, previewUrl } = await pictureFromFile(file);
            const studentId = file.name.replace(/\.[^.]+$/, "");
            const [named] = nameCast([{ studentId, src: previewUrl }], graduates);
            return { ...named, open: async () => canvas };
          }),
        ),
      ),
  };
}

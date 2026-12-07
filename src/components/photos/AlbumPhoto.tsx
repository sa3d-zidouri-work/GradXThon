// One album photo at its own shape, with your face ringed in gold and, while the search scans,
// a faint frame on every face it reads. Feature: find all your photos.
// Owner: stream 11 (find my photos).
"use client";

import type { FaceBox, IndexedPhoto } from "@/photos/photo-index";

interface AlbumPhotoProps {
  photo: IndexedPhoto;
  /** Your face in this photo. */
  yourFace?: FaceBox;
  /** Draws a faint frame on every face, as the scan reads them. */
  showAllFaces?: boolean;
  className?: string;
}

/** The model's face box is tight; the gold ring sits a little wider so it frames the face. */
const RING_SCALE = 1.35;

function boxStyle(box: FaceBox, scale = 1) {
  const width = box.width * scale;
  const height = box.height * scale;
  return {
    left: `${(box.x - (width - box.width) / 2) * 100}%`,
    top: `${(box.y - (height - box.height) / 2) * 100}%`,
    width: `${width * 100}%`,
    height: `${height * 100}%`,
  };
}

export function AlbumPhoto({
  photo,
  yourFace,
  showAllFaces = false,
  className = "",
}: AlbumPhotoProps) {
  return (
    <div
      className={`relative overflow-hidden bg-subtle ${className}`}
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- photos can be previews made on the device, and the face rings need the photo's exact frame */}
      <img
        src={photo.src}
        alt={photo.caption}
        loading="lazy"
        className="absolute inset-0 size-full object-cover"
      />
      {showAllFaces &&
        photo.faces.map((face, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute rounded-xl border border-white/80"
            style={boxStyle(face.box)}
          />
        ))}
      {yourFace && (
        <span
          aria-hidden="true"
          className="absolute rounded-[45%] border-[3px] border-gold shadow-[0_0_18px_4px_color-mix(in_srgb,var(--gold)_65%,transparent)]"
          style={boxStyle(yourFace, RING_SCALE)}
        />
      )}
    </div>
  );
}

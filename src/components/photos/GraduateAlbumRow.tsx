// One graduate's sorted album on the organizer page: their reference face, name, photo count
// and a strip of their photos with their face ringed. Feature: find all your photos
// (organizer side). Owner: stream 11 (find my photos).
"use client";

import { useT } from "@/i18n/use-t";
import type { PhotoMatch } from "@/photos/find-my-photos";
import { AlbumPhoto } from "./AlbumPhoto";
import { photoCount } from "./count-words";

interface GraduateAlbumRowProps {
  name: string;
  referenceSrc: string;
  matches: PhotoMatch[];
}

export function GraduateAlbumRow({ name, referenceSrc, matches }: GraduateAlbumRowProps) {
  const t = useT();
  return (
    <li className="flex flex-col gap-2 rounded-2xl bg-page p-3" data-graduate-album={name}>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- the reference photo, possibly made on the device */}
        <img
          src={referenceSrc}
          alt=""
          className="size-11 rounded-full border-2 border-gold object-cover"
        />
        <span className="font-bold">{name}</span>
        <span
          data-album-count
          className="ms-auto rounded-full bg-brand-soft px-3 py-0.5 text-sm font-bold text-brand"
        >
          {matches.length === 0 ? t("photos.noPhotos") : photoCount(t, matches.length)}
        </span>
      </div>
      {matches.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {matches.map((match) => (
            <AlbumPhoto
              key={match.photo.id}
              photo={match.photo}
              yourFace={match.face.box}
              className="w-40 shrink-0 rounded-lg"
            />
          ))}
        </div>
      )}
    </li>
  );
}

// Reads the sample album: its list (photos, captions, cast) and its prebuilt face index, both
// served from public/photos/sample, with its title, note and captions in the chosen language.
// The index is optional, since the organizer page can build it live.
// Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/i18n/use-t";
import { indexInLanguage, manifestInLanguage } from "@/photos/album-in-language";
import { readAlbumManifest, type AlbumManifest } from "@/photos/album-manifest";
import { readPhotoIndex, type PhotoIndex } from "@/photos/photo-index";

const SAMPLE_FOLDER = "/photos/sample";

export interface SampleAlbum {
  manifest: AlbumManifest;
  index: PhotoIndex | null;
}

export type SampleAlbumState =
  { status: "loading" } | { status: "ready"; album: SampleAlbum } | { status: "missing" };

async function fetchJson(path: string): Promise<unknown | null> {
  const response = await fetch(`${SAMPLE_FOLDER}/${path}`);
  return response.ok ? response.json() : null;
}

export async function loadSampleAlbum(): Promise<SampleAlbum | null> {
  const [manifest, index] = await Promise.all([fetchJson("album.json"), fetchJson("index.json")]);
  if (!manifest) return null;
  return { manifest: readAlbumManifest(manifest), index: index ? readPhotoIndex(index) : null };
}

export function useSampleAlbum(): SampleAlbumState {
  const language = useLanguage();
  const [state, setState] = useState<SampleAlbumState>({ status: "loading" });
  useEffect(() => {
    let active = true;
    loadSampleAlbum()
      .then(
        (album) => active && setState(album ? { status: "ready", album } : { status: "missing" }),
      )
      .catch(() => active && setState({ status: "missing" }));
    return () => {
      active = false;
    };
  }, []);
  return useMemo(() => {
    if (state.status !== "ready") return state;
    const { manifest, index } = state.album;
    return {
      status: "ready",
      album: {
        manifest: manifestInLanguage(manifest, language),
        index: index && indexInLanguage(index, manifest, language),
      },
    };
  }, [state, language]);
}

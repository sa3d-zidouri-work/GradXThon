// The state of a graduate's photo search: consent, the reference fingerprint (kept in memory
// only), the photos marked "ليست أنا", and the matches in the chosen album. Closing the page
// or "امسح كل شيء" forgets all of it. Feature: find all your photos.
// Owner: stream 11 (find my photos).
"use client";

import { useCallback, useMemo, useState } from "react";
import { findMyPhotos, type PhotoMatch } from "@/photos/find-my-photos";
import type { PhotoIndex } from "@/photos/photo-index";
import { pickSelfieFace } from "@/photos/selfie-face";
import { findFaces, type Picture } from "./face-model";

export type SearchStep = "consent" | "reference" | "reading" | "scanning" | "results";

/** Why a reference picture did not work; each names its text in the photos area. */
export type SearchError = "noFace" | "faceTooSmall" | "modelFailed";

export interface PhotoSearch {
  step: SearchStep;
  error: SearchError | null;
  /** The selfie as the graduate sees it; never sent anywhere. */
  selfieUrl: string | null;
  matches: PhotoMatch[];
  agree: () => void;
  searchWith: (picture: Picture, previewUrl: string) => Promise<void>;
  finishScan: () => void;
  markNotMe: (photoId: string) => void;
  startOver: () => void;
  forgetAll: () => void;
}

export function usePhotoSearch(album: PhotoIndex | null): PhotoSearch {
  const [step, setStep] = useState<SearchStep>("consent");
  const [error, setError] = useState<SearchError | null>(null);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [references, setReferences] = useState<number[][]>([]);
  const [hiddenPhotoIds, setHiddenPhotoIds] = useState<ReadonlySet<string>>(new Set());

  const matches = useMemo(
    () => (album ? findMyPhotos(references, album, { hiddenPhotoIds }) : []),
    [album, references, hiddenPhotoIds],
  );

  const searchWith = useCallback(async (picture: Picture, previewUrl: string) => {
    setError(null);
    setSelfieUrl(previewUrl);
    setStep("reading");
    try {
      const selfie = pickSelfieFace(await findFaces(picture, "selfie"));
      if (!selfie.ok) {
        setError(selfie.reason === "no-face" ? "noFace" : "faceTooSmall");
        setStep("reference");
        return;
      }
      setReferences([selfie.face.fingerprint]);
      setHiddenPhotoIds(new Set());
      setStep("scanning");
    } catch {
      setError("modelFailed");
      setStep("reference");
    }
  }, []);

  const startOver = useCallback(() => {
    setReferences([]);
    setSelfieUrl(null);
    setError(null);
    setStep("reference");
  }, []);

  const finishScan = useCallback(() => setStep("results"), []);

  return {
    step,
    error,
    selfieUrl,
    matches,
    agree: () => setStep("reference"),
    searchWith,
    finishScan,
    markNotMe: (photoId) => setHiddenPhotoIds((hidden) => new Set([...hidden, photoId])),
    startOver,
    forgetAll: () => {
      startOver();
      setHiddenPhotoIds(new Set());
      setStep("consent");
    },
  };
}

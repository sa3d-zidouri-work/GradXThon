// The "صوري" page: after the ceremony a graduate agrees, gives one selfie, and gets every
// photo of the night they appear in, matched on the phone against the album's face index.
// Mounted by src/app/photos/page.tsx. Feature: find all your photos (one-shot face matching).
// Owner: stream 11 (find my photos).
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import type { PhotoMatch } from "@/photos/find-my-photos";
import type { PhotoIndex } from "@/photos/photo-index";
import { nameCast } from "./cast-names";
import { ConsentStep } from "./ConsentStep";
import { photoCount } from "./count-words";
import { prepareFaceModel } from "./face-model";
import { ModelProgressBar } from "./ModelProgressBar";
import { OwnPhotosPicker } from "./OwnPhotosPicker";
import { PhotoGallery } from "./PhotoGallery";
import { PhotoViewer } from "./PhotoViewer";
import { ReferenceStep } from "./ReferenceStep";
import { SearchProgress } from "./SearchProgress";
import { usePhotoSearch } from "./use-photo-search";
import { useSampleAlbum } from "./use-sample-album";

export function MyPhotos() {
  const t = useT();
  const { graduates } = useJourneyData();
  const sample = useSampleAlbum();
  const [ownAlbum, setOwnAlbum] = useState<PhotoIndex | null>(null);
  const sampleAlbum = sample.status === "ready" ? sample.album : null;
  const album = ownAlbum ?? sampleAlbum?.index ?? null;
  const search = usePhotoSearch(album);
  const [open, setOpen] = useState<PhotoMatch | null>(null);
  const warmUpSrc = sampleAlbum?.manifest.cast[0]?.src ?? null;
  const sampleSettled = sample.status !== "loading";
  useEffect(() => {
    if (sampleSettled) void prepareFaceModel(warmUpSrc); // download while the graduate reads
  }, [sampleSettled, warmUpSrc]);
  const cast = useMemo(
    () => (sampleAlbum && !ownAlbum ? nameCast(sampleAlbum.manifest.cast, graduates) : []),
    [sampleAlbum, ownAlbum, graduates],
  );

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand">{t("photos.pageTitle")}</h1>
          <p className="text-ink-quiet">{t("photos.pageLead")}</p>
        </div>
        <Link href="/" className="shrink-0 rounded-full bg-card px-4 py-2 font-bold shadow-sm">
          {t("photos.backToJourney")}
        </Link>
      </header>

      {sample.status !== "loading" && search.step !== "results" && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-ink-quiet">
            {album
              ? t("photos.album", {
                  title: album.title,
                  photos: photoCount(t, album.photos.length),
                })
              : t("photos.noAlbum")}
          </span>
          {(search.step === "consent" || search.step === "reference") && (
            <OwnPhotosPicker onAlbum={setOwnAlbum} />
          )}
        </div>
      )}

      {(search.step === "consent" || search.step === "reference") && (
        <ModelProgressBar className="text-ink-quiet" />
      )}
      {search.step === "consent" && <ConsentStep onAgree={search.agree} />}
      {album && search.step === "reference" && (
        <ReferenceStep cast={cast} error={search.error} onPicture={search.searchWith} />
      )}
      {album && (search.step === "reading" || search.step === "scanning") && (
        <SearchProgress
          phase={search.step}
          selfieUrl={search.selfieUrl}
          album={album}
          matches={search.matches}
          onDone={search.finishScan}
        />
      )}
      {search.step === "results" && (
        <>
          <h2 className="text-xl font-bold">
            {search.matches.length > 0
              ? t("photos.found", { photos: photoCount(t, search.matches.length) })
              : t("photos.foundNone")}
          </h2>
          <PhotoGallery matches={search.matches} onOpen={setOpen} />
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={search.startOver}
              className="h-12 rounded-2xl bg-brand font-bold text-on-brand"
            >
              {t("photos.searchAgain")}
            </button>
            <button
              type="button"
              onClick={search.forgetAll}
              className="h-12 rounded-2xl border border-line-strong bg-card font-bold"
            >
              {t("photos.forgetAll")}
            </button>
          </div>
        </>
      )}

      {open && (
        <PhotoViewer
          match={open}
          onClose={() => setOpen(null)}
          onNotMe={() => {
            search.markNotMe(open.photo.id);
            setOpen(null);
          }}
        />
      )}
    </main>
  );
}

// The organizer's sorting page (/photos/organizer): index the night's photos, give one photo
// per graduate, and see every graduate's album form, with guests left unnamed. It also saves
// the face index the "صوري" page reads. Feature: find all your photos (organizer side, the
// one-shot sort). Owner: stream 11 (find my photos).
"use client";

import type { ReactNode } from "react";
import { downloadFile } from "@/components/share/download-file";
import { useLanguage, useT } from "@/i18n/use-t";
import { countFaces } from "@/photos/photo-index";
import { faceCount, photoCount } from "./count-words";
import { GraduateAlbumRow } from "./GraduateAlbumRow";
import { useOrganizer } from "./use-organizer";
import { useSampleAlbum } from "./use-sample-album";

const buttonClass =
  "h-12 rounded-2xl bg-brand px-4 font-bold text-on-brand disabled:bg-subtle disabled:text-ink-quiet";
const fileButtonClass =
  "flex h-12 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-card px-4 font-bold";

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-card p-5 shadow-sm">
      <h2 className="text-lg font-bold text-brand">{title}</h2>
      {children}
    </section>
  );
}

export function OrganizerView() {
  const t = useT();
  const listNames = new Intl.ListFormat(useLanguage());
  const sample = useSampleAlbum();
  const manifest = sample.status === "ready" ? sample.album.manifest : null;
  const organizer = useOrganizer();
  const { index, progress, references, sorted } = organizer;

  const saveIndex = () =>
    index &&
    downloadFile(new File([JSON.stringify(index)], "index.json", { type: "application/json" }));

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-brand">{t("photos.organizerTitle")}</h1>
        <p className="text-ink-quiet">{t("photos.organizerLead")}</p>
      </header>
      {organizer.failed && (
        <p role="alert" className="rounded-2xl bg-red/10 px-4 py-3 text-red">
          {t("photos.organizerFailed")}
        </p>
      )}

      <Step title={t("photos.albumStep")}>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className={buttonClass}
            disabled={!manifest || !!progress}
            onClick={() => manifest && organizer.indexSample(manifest)}
          >
            {t("photos.indexSample")}
          </button>
          <label className={fileButtonClass}>
            {t("photos.indexOwn")}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) =>
                organizer.indexFiles(t("photos.ownAlbumTitle"), [...(event.target.files ?? [])])
              }
            />
          </label>
        </div>
        <p aria-live="polite" className="text-sm font-medium">
          {progress
            ? t("photos.indexProgress", {
                done: progress.done,
                total: progress.total,
                faces: faceCount(t, progress.faces),
              })
            : index
              ? t("photos.indexed", {
                  photos: photoCount(t, index.photos.length),
                  faces: faceCount(t, countFaces(index)),
                })
              : null}
        </p>
        {index && !progress && (
          <button
            type="button"
            onClick={saveIndex}
            className="self-start text-sm font-bold text-brand underline underline-offset-4"
          >
            {t("photos.downloadIndex")}
          </button>
        )}
      </Step>

      <Step title={t("photos.castStep")}>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className={buttonClass}
            disabled={!manifest}
            onClick={() => manifest && organizer.takeSampleCast(manifest)}
          >
            {t("photos.castSample")}
          </button>
          <label className={fileButtonClass}>
            {t("photos.castOwn")}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) => organizer.takeCastFiles([...(event.target.files ?? [])])}
            />
          </label>
        </div>
        <p className="text-sm text-ink-quiet">{t("photos.castOwnHint")}</p>
        {references.length > 0 && (
          <p className="text-sm font-medium">
            {t("photos.castReady", { count: references.length })}
          </p>
        )}
        {organizer.skipped.length > 0 && (
          <p className="text-sm text-red">
            {t("photos.castSkipped", { names: listNames.format(organizer.skipped) })}
          </p>
        )}
      </Step>

      <Step title={t("photos.albumsStep")}>
        {sorted ? (
          <>
            <ul className="flex flex-col gap-3">
              {sorted.albums.map((album) => {
                const reference = references.find(
                  (entry) => entry.graduateId === album.graduateId,
                )!;
                return (
                  <GraduateAlbumRow
                    key={album.graduateId}
                    name={reference.name}
                    referenceSrc={reference.src}
                    matches={album.matches}
                  />
                );
              })}
            </ul>
            <p className="text-sm text-ink-quiet">
              {t("photos.unnamed", {
                unknown: faceCount(t, sorted.unknownFaces),
                unsure: faceCount(t, sorted.unsureFaces),
              })}
            </p>
          </>
        ) : (
          <p className="text-ink-quiet">{t("photos.albumsWaiting")}</p>
        )}
      </Step>
    </main>
  );
}

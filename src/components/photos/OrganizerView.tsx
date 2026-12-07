// The organizer's sorting page (/photos/organizer): index the night's photos, give one photo
// per graduate, and see every graduate's album form, with guests left unnamed. It also saves
// the face index the "صوري" page reads. Feature: find all your photos (organizer side, the
// one-shot sort). Owner: stream 11 (find my photos).
"use client";

import type { ReactNode } from "react";
import { downloadFile } from "@/components/share/download-file";
import { countFaces } from "@/photos/photo-index";
import { GraduateAlbumRow } from "./GraduateAlbumRow";
import { organizerText as text } from "./organizer-text";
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
        <h1 className="font-display text-3xl font-bold text-brand">{text.pageTitle}</h1>
        <p className="text-ink-quiet">{text.pageLead}</p>
      </header>
      {organizer.failed && (
        <p role="alert" className="rounded-2xl bg-red/10 px-4 py-3 text-red">
          {text.failed}
        </p>
      )}

      <Step title={text.albumStep}>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className={buttonClass}
            disabled={!manifest || !!progress}
            onClick={() => manifest && organizer.indexSample(manifest)}
          >
            {text.indexSample}
          </button>
          <label className={fileButtonClass}>
            {text.indexOwn}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) =>
                organizer.indexFiles(text.indexOwn, [...(event.target.files ?? [])])
              }
            />
          </label>
        </div>
        <p aria-live="polite" className="text-sm font-medium">
          {progress
            ? text.progress(progress.done, progress.total, progress.faces)
            : index
              ? text.indexed(index.photos.length, countFaces(index))
              : null}
        </p>
        {index && !progress && (
          <button
            type="button"
            onClick={saveIndex}
            className="self-start text-sm font-bold text-brand underline underline-offset-4"
          >
            {text.downloadIndex}
          </button>
        )}
      </Step>

      <Step title={text.castStep}>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className={buttonClass}
            disabled={!manifest}
            onClick={() => manifest && organizer.takeSampleCast(manifest)}
          >
            {text.castSample}
          </button>
          <label className={fileButtonClass}>
            {text.castOwn}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) => organizer.takeCastFiles([...(event.target.files ?? [])])}
            />
          </label>
        </div>
        <p className="text-sm text-ink-quiet">{text.castOwnHint}</p>
        {references.length > 0 && (
          <p className="text-sm font-medium">{text.castReady(references.length)}</p>
        )}
        {organizer.skipped.length > 0 && (
          <p className="text-sm text-red">{text.castSkipped(organizer.skipped.join("، "))}</p>
        )}
      </Step>

      <Step title={text.albumsStep}>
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
              {text.unnamed(sorted.unknownFaces, sorted.unsureFaces)}
            </p>
          </>
        ) : (
          <p className="text-ink-quiet">{text.albumsWaiting}</p>
        )}
      </Step>
    </main>
  );
}

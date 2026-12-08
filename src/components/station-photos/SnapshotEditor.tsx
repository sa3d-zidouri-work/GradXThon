// A station's snapshot once it exists: the framed picture as it will be shared, a choice of
// post or story shape, share and save, "show it on the class wall", and change or remove.
// The frame lands with a camera flash the first time. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useState } from "react";
import { primaryButton, secondaryButton } from "@/components/cards/button-styles";
import type { StationView } from "@/contracts/engine";
import { useT } from "@/i18n/use-t";
import { removeSnapshot, saveSnapshot } from "@/station-photos/snapshot-library";
import type { MySnapshot } from "@/station-photos/types";
import { downloadFile } from "@/components/share/download-file";
import { type FrameFormat, frameFormats } from "./frame/frame-layout";
import { PhotoInputs } from "./PhotoPickButtons";
import { shareSnapshot } from "./share-snapshot";
import { DownloadIcon, ShareIcon } from "./snapshot-icons";
import { useFramedSnapshot } from "./use-framed-snapshot";
import { useFrameWords } from "./use-frame-words";
import type { PhotoPicker } from "./use-photo-picker";

interface SnapshotEditorProps {
  snapshot: MySnapshot;
  station: StationView;
  picker: PhotoPicker;
  personName: string;
}

const shapeOf: Record<FrameFormat, string> = { post: "aspect-[4/5]", story: "aspect-[9/16]" };

export function SnapshotEditor({ snapshot, station, picker, personName }: SnapshotEditorProps) {
  const t = useT();
  const reduceMotion = useReducedMotionConfig();
  const [format, setFormat] = useState<FrameFormat>("post");
  const [textCopied, setTextCopied] = useState(false);
  const framed = useFramedSnapshot(snapshot, station, format);
  const { shareTextFor } = useFrameWords();

  const share = async () => {
    if (!framed) return;
    const result = await shareSnapshot(framed.file, shareTextFor(station));
    setTextCopied(result.textCopied && result.outcome !== "closed");
  };

  return (
    <div className="flex flex-col gap-3">
      <PhotoInputs picker={picker} />
      <div
        className={`relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-subtle ${shapeOf[format]}`}
      >
        {framed ? (
          // eslint-disable-next-line @next/next/no-img-element -- a picture drawn on the device
          <img
            src={framed.url}
            alt={t("share.photoFramedAlt", { name: personName, station: station.title })}
            className="size-full object-contain"
          />
        ) : (
          <p className="grid size-full place-items-center text-sm text-ink-quiet">
            {t("share.photoPreparing")}
          </p>
        )}
        {framed && !reduceMotion && (
          <motion.div
            key={`${snapshot.takenAt}-${String(snapshot.photo?.size)}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        )}
      </div>

      <div
        role="group"
        aria-label={t("share.photoFormat")}
        className="mx-auto flex rounded-full border border-line p-1"
      >
        {frameFormats.map((shape) => (
          <button
            key={shape}
            type="button"
            aria-pressed={format === shape}
            onClick={() => setFormat(shape)}
            className="min-h-10 rounded-full px-5 text-sm font-bold text-ink-quiet aria-pressed:bg-brand aria-pressed:text-on-brand"
          >
            {t(shape === "post" ? "share.formatPost" : "share.formatStory")}
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className={primaryButton} onClick={share} disabled={!framed}>
          <ShareIcon className="size-5" />
          {t("share.photoShare")}
        </button>
        <button
          type="button"
          className={secondaryButton}
          onClick={() => framed && downloadFile(framed.file)}
          disabled={!framed}
        >
          <DownloadIcon className="size-5" />
          {t("share.photoSave")}
        </button>
      </div>
      {textCopied && (
        <p role="status" className="text-center text-sm text-green">
          {t("share.captionCopied")}
        </p>
      )}

      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 py-2">
        <input
          type="checkbox"
          className="size-5 accent-brand"
          checked={snapshot.onWall}
          onChange={(event) => saveSnapshot({ ...snapshot, onWall: event.target.checked })}
        />
        <span className="font-bold">{t("share.photoOnWall")}</span>
      </label>

      <div className="grid grid-cols-3 items-center gap-x-3 text-center text-sm leading-tight font-bold">
        <button
          type="button"
          className="min-h-10 text-brand underline-offset-4 hover:underline"
          onClick={picker.takePhoto}
        >
          {t("share.photoReplace")}
        </button>
        <button
          type="button"
          className="min-h-10 text-brand underline-offset-4 hover:underline"
          onClick={picker.choosePhoto}
        >
          {t("share.photoChoose")}
        </button>
        <button
          type="button"
          className="min-h-10 text-red underline-offset-4 hover:underline"
          onClick={() => removeSnapshot(snapshot.stationId)}
        >
          {t("share.photoRemove")}
        </button>
      </div>
    </div>
  );
}

// The one reference picture: take a selfie, pick a photo from the device, or try the sample
// album as one of its fictional graduates. Hands the picture to the search and shows why a
// picture did not work. Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import { useCallback, useState } from "react";
import { useT } from "@/i18n/use-t";
import type { NamedCastMember } from "./cast-names";
import type { Picture } from "./face-model";
import { loadPicture, pictureFromFile } from "./load-picture";
import { SelfieCamera } from "./SelfieCamera";
import type { SearchError } from "./use-photo-search";

interface ReferenceStepProps {
  cast: NamedCastMember[];
  error: SearchError | null;
  onPicture: (picture: Picture, previewUrl: string) => void;
}

export function ReferenceStep({ cast, error, onPicture }: ReferenceStepProps) {
  const t = useT();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const closeBlockedCamera = useCallback(() => {
    setCameraOpen(false);
    setCameraBlocked(true);
  }, []);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    const { canvas, previewUrl } = await pictureFromFile(file);
    onPicture(canvas, previewUrl);
  };

  return (
    <section
      aria-labelledby="reference-title"
      className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm"
    >
      <div>
        <h2 id="reference-title" className="text-lg font-bold text-brand">
          {t("photos.referenceTitle")}
        </h2>
        <p className="text-ink-quiet">{t("photos.referenceLead")}</p>
      </div>
      {(error || cameraBlocked) && (
        <p role="alert" className="rounded-2xl bg-red/10 px-4 py-3 font-medium text-red">
          {error ? t(`photos.${error}`) : t("photos.cameraBlocked")}
        </p>
      )}
      {cameraOpen ? (
        <SelfieCamera
          onCapture={(canvas, previewUrl) => onPicture(canvas, previewUrl)}
          onCancel={() => setCameraOpen(false)}
          onBlocked={closeBlockedCamera}
        />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            className="h-13 rounded-2xl bg-brand px-4 text-lg font-bold text-on-brand"
          >
            {t("photos.takeSelfie")}
          </button>
          <label className="flex h-13 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-card px-4 font-bold">
            {t("photos.pickPhoto")}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => pickFile(event.target.files?.[0])}
            />
          </label>
        </div>
      )}
      {cast.length > 0 && !cameraOpen && (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <p className="text-sm font-medium text-ink-quiet">{t("photos.trySample")}</p>
          <div className="flex flex-wrap gap-2">
            {cast.map((member) => (
              <button
                key={member.studentId}
                type="button"
                onClick={async () => onPicture(await loadPicture(member.src), member.src)}
                className="flex items-center gap-2 rounded-full border border-line bg-page py-1 ps-1 pe-4 font-medium transition hover:border-gold"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a small face crop, no layout shift */}
                <img
                  src={member.src}
                  alt=""
                  className="size-10 rounded-full object-cover object-[center_25%]"
                />
                {member.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

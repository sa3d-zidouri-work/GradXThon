// A thin bar with a percentage while the face model downloads, so the wait is never a blank
// screen. Shows nothing once the model is ready. Takes the text color of where it sits.
// Feature: find all your photos (visible model loading). Owner: stream 11 (find my photos).
"use client";

import { useT } from "@/i18n/use-t";
import { useModelProgress } from "./model-progress";

export function ModelProgressBar({ className = "" }: { className?: string }) {
  const t = useT();
  const { status, fraction } = useModelProgress();
  if (status !== "downloading") return null;
  const percent = Math.round(fraction * 100);
  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      <p className="text-sm opacity-80">{t("photos.modelProgress", { percent })}</p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 w-full overflow-hidden rounded-full bg-current/15"
      >
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

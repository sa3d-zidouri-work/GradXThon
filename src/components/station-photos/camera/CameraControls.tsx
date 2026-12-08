// The buttons under the camera frame. While live: the 3-second timer, the round shutter, and
// the switch between the front and back cameras (only when the device has two). After the
// shot: retake, or use this photo. Station snapshots feature (in-app camera).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import type { RefObject } from "react";
import { useT } from "@/i18n/use-t";
import { SwitchCameraIcon, TimerIcon } from "../snapshot-icons";

const roundButton =
  "grid size-13 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white/10 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-black";

interface LiveControlsProps {
  shutter: RefObject<HTMLButtonElement | null>;
  canShoot: boolean;
  canSwitch: boolean;
  timerOn: boolean;
  onTimer: () => void;
  onShoot: () => void;
  onSwitch: () => void;
}

export function LiveControls({
  shutter,
  canShoot,
  canSwitch,
  timerOn,
  onTimer,
  onShoot,
  onSwitch,
}: LiveControlsProps) {
  const t = useT();
  return (
    <div className="mx-auto grid w-full max-w-xs grid-cols-3 items-center justify-items-center">
      <button
        type="button"
        aria-pressed={timerOn}
        aria-label={t("share.cameraTimer")}
        className={roundButton}
        onClick={onTimer}
      >
        <TimerIcon className="size-6" />
      </button>
      <button
        ref={shutter}
        type="button"
        aria-label={t("share.cameraShutter")}
        disabled={!canShoot}
        onClick={onShoot}
        className="size-20 rounded-full border-4 border-white p-1.5 transition active:scale-95 disabled:opacity-40"
      >
        <span className="block size-full rounded-full bg-white" />
      </button>
      {canSwitch ? (
        <button
          type="button"
          aria-label={t("share.cameraSwitch")}
          className={roundButton}
          onClick={onSwitch}
        >
          <SwitchCameraIcon className="size-6" />
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
    </div>
  );
}

interface ReviewControlsProps {
  onRetake: () => void;
  onUse: () => void;
}

const reviewButton =
  "flex min-h-13 flex-1 items-center justify-center rounded-2xl px-5 font-bold transition active:scale-[0.98]";

export function ReviewControls({ onRetake, onUse }: ReviewControlsProps) {
  const t = useT();
  return (
    <div className="mx-auto flex w-full max-w-sm gap-3">
      <button
        type="button"
        className={`${reviewButton} border border-white/60 text-white hover:bg-white/10`}
        onClick={onRetake}
      >
        {t("share.cameraRetake")}
      </button>
      <button
        type="button"
        className={`${reviewButton} bg-brand text-on-brand hover:brightness-105`}
        onClick={onUse}
      >
        {t("share.cameraUse")}
      </button>
    </div>
  );
}

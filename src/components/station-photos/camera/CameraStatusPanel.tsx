// What shows in the frame's photo window while the camera is not live: the ask to allow it
// while the browser's prompt is open, or what went wrong with a way forward: try again, the
// phone's own camera app (on touch screens) or a photo from the device.
// Station snapshots feature (in-app camera). Owner: stream 4 (moments, sharing and offline).
"use client";

import type { CSSProperties } from "react";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/use-t";
import { CameraIcon, PictureIcon } from "../snapshot-icons";
import type { CameraStatus } from "./use-camera";

interface CameraStatusPanelProps {
  status: Exclude<CameraStatus, "live">;
  windowBox: CSSProperties;
  onRetry: () => void;
  onPhoneCamera: () => void;
  onChoosePhoto: () => void;
}

const messageOf: Record<CameraStatusPanelProps["status"], MessageKey> = {
  asking: "share.cameraAsking",
  denied: "share.cameraDenied",
  unavailable: "share.cameraUnavailable",
  failed: "share.cameraFailed",
};

const panelButton =
  "flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/60 px-4 text-sm font-bold text-white hover:bg-white/10";

export function CameraStatusPanel({
  status,
  windowBox,
  onRetry,
  onPhoneCamera,
  onChoosePhoto,
}: CameraStatusPanelProps) {
  const t = useT();
  const isProblem = status !== "asking";
  return (
    <div
      role={isProblem ? "alert" : "status"}
      className="absolute flex flex-col items-center justify-center gap-2 bg-black/80 px-4 pt-4 pb-14 text-center text-white"
      style={windowBox}
    >
      {!isProblem && <CameraIcon className="size-10 motion-safe:animate-pulse" />}
      <p className="max-w-64 text-sm leading-snug font-medium">{t(messageOf[status])}</p>
      {isProblem && (
        <div className="flex flex-col items-stretch gap-2 pt-1">
          {status !== "unavailable" && (
            <button type="button" className={panelButton} onClick={onRetry}>
              {t("share.cameraRetry")}
            </button>
          )}
          <button
            type="button"
            className={`${panelButton} hidden pointer-coarse:flex`}
            onClick={onPhoneCamera}
          >
            <CameraIcon className="size-4" />
            {t("share.cameraPhoneApp")}
          </button>
          <button type="button" className={panelButton} onClick={onChoosePhoto}>
            <PictureIcon className="size-4" />
            {t("share.photoChoose")}
          </button>
        </div>
      )}
    </div>
  );
}

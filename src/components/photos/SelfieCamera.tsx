// The front camera for the reference selfie: a live mirrored preview and one button that takes
// the picture. The camera turns off as soon as the picture is taken or the camera is closed.
// Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/use-t";

interface SelfieCameraProps {
  onCapture: (canvas: HTMLCanvasElement, previewUrl: string) => void;
  onCancel: () => void;
  onBlocked: () => void;
}

export function SelfieCamera({ onCapture, onCancel, onBlocked }: SelfieCameraProps) {
  const t = useT();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let active = true;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 } }, audio: false })
      .then((opened) => {
        stream = opened;
        if (!active || !videoRef.current)
          return opened.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = opened;
        setReady(true);
      })
      .catch(onBlocked);
    if (!navigator.mediaDevices) onBlocked();
    return () => {
      active = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onBlocked]);

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d")!;
    context.translate(canvas.width, 0); // keep the picture as the person saw it, like a mirror
    context.scale(-1, 1);
    context.drawImage(video, 0, 0);
    onCapture(canvas, canvas.toDataURL("image/jpeg", 0.85));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-ink sm:aspect-video">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="size-full -scale-x-100 object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[22%] inset-y-[14%] rounded-[50%] border-2 border-dashed border-white/70"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 rounded-2xl border border-line-strong bg-card font-bold"
        >
          {t("photos.cameraCancel")}
        </button>
        <button
          type="button"
          onClick={capture}
          disabled={!ready}
          className="h-12 rounded-2xl bg-brand font-bold text-on-brand disabled:bg-subtle disabled:text-ink-quiet"
        >
          {t("photos.cameraCapture")}
        </button>
      </div>
    </div>
  );
}

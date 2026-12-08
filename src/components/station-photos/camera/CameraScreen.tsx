// The in-app camera over the whole screen: the live camera shows through the station's KFUPM
// frame exactly where the photo will sit, so the graduate frames the shot as it will be shared.
// The shutter (with an optional 3-second timer) takes the still, a flash confirms it, and the
// graduate keeps it or retakes it. Closes with the button or Escape and turns the camera off.
// Station snapshots feature (in-app camera). Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { StationView } from "@/contracts/engine";
import { CloseIcon } from "@/components/shell/icons";
import { useT } from "@/i18n/use-t";
import { frameLayouts } from "../frame/frame-layout";
import { useFrameWords } from "../use-frame-words";
import { LiveControls, ReviewControls } from "./CameraControls";
import { CameraStatusPanel } from "./CameraStatusPanel";
import { useCamera } from "./use-camera";
import { useCameraOverlay } from "./use-camera-overlay";

export interface CameraScreenProps {
  station: Pick<StationView, "order" | "title">;
  now: number;
  onClose: () => void;
  onUse: (photo: Blob) => void;
  onPhoneCamera: () => void;
  onChoosePhoto: () => void;
}

const timerSeconds = 3;
const { story } = frameLayouts;
const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;
/** Where the photo sits in the story frame, so the camera shows through exactly there. */
const windowBox = {
  left: percent(story.photo.x, story.width),
  top: percent(story.photo.y, story.height),
  width: percent(story.photo.width, story.width),
  height: percent(story.photo.height, story.height),
};
/** The frame keeps its story shape and leaves room for the bar on top and the shutter below. */
const frameWidth = "min(100%, calc((100dvh - 12rem) * 9 / 16))";

export function CameraScreen(props: CameraScreenProps) {
  const { station, onClose } = props;
  const t = useT();
  const reduceMotion = useReducedMotionConfig();
  const video = useRef<HTMLVideoElement>(null);
  const camera = useCamera(video);
  const { wordsFor } = useFrameWords();
  const overlay = useCameraOverlay(wordsFor(station, props.now));
  const shutter = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  /** The still and the link that shows it; the link is freed when the still changes. */
  const [taken, setTaken] = useState<{ photo: Blob; url: string } | null>(null);
  const [flashes, setFlashes] = useState(0);
  const timers = useRef<number[]>([]);

  const shoot = async () => {
    const photo = await camera.capture();
    if (!photo) return;
    setFlashes((count) => count + 1);
    setTaken({ photo, url: URL.createObjectURL(photo) });
  };

  /** Counts 3, 2, 1 over the frame, then shoots. */
  const shootAfterTimer = () => {
    setCountdown(timerSeconds);
    for (let left = timerSeconds - 1; left >= 1; left -= 1) {
      const delay = (timerSeconds - left) * 1000;
      timers.current.push(window.setTimeout(() => setCountdown(left), delay));
    }
    const finish = () => {
      setCountdown(null);
      void shoot();
    };
    timers.current.push(window.setTimeout(finish, timerSeconds * 1000));
  };

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(
    () => () => {
      if (taken) URL.revokeObjectURL(taken.url);
    },
    [taken],
  );

  // Focus lands on the close button once, when the camera opens.
  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={t("share.cameraTitle")}
      className="fixed inset-0 z-[70] flex touch-none flex-col overscroll-contain bg-black text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <header className="flex items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="font-bold">{t("share.cameraTitle")}</h2>
          <p className="truncate text-sm text-white/70">{station.title}</p>
        </div>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label={t("share.cameraClose")}
          className="grid size-11 place-items-center rounded-full border border-white/40 hover:bg-white/10"
        >
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 items-center justify-center px-3">
        <div
          className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-neutral-900"
          style={{ width: frameWidth }}
        >
          <video
            ref={video}
            autoPlay
            muted
            playsInline
            aria-label={t("share.cameraFrameLabel", { station: station.title })}
            className="absolute object-cover"
            style={{
              ...windowBox,
              objectPosition: "50% 40%",
              transform: camera.isMirrored ? "scaleX(-1)" : undefined,
            }}
          />
          {taken && (
            // eslint-disable-next-line @next/next/no-img-element -- a still taken on the device
            <img
              src={taken.url}
              alt={t("share.cameraTakenAlt", { station: station.title })}
              className="absolute object-cover"
              style={{ ...windowBox, objectPosition: "50% 40%" }}
            />
          )}
          {camera.status !== "live" && !taken && (
            <CameraStatusPanel
              status={camera.status}
              windowBox={windowBox}
              onRetry={camera.tryAgain}
              onPhoneCamera={props.onPhoneCamera}
              onChoosePhoto={props.onChoosePhoto}
            />
          )}
          {overlay && (
            // eslint-disable-next-line @next/next/no-img-element -- the frame drawn on the device
            <img src={overlay} alt="" className="pointer-events-none absolute inset-0 size-full" />
          )}
          {countdown !== null && (
            <p
              aria-live="assertive"
              className="absolute grid place-items-center font-display text-8xl font-bold drop-shadow-lg"
              style={windowBox}
            >
              {countdown}
            </p>
          )}
          <AnimatePresence>
            {!reduceMotion && flashes > 0 && (
              <motion.div
                key={flashes}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white"
                initial={{ opacity: 0.95 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* One height for both rows, so the frame stays put after the shot. */}
      <footer className="box-content flex min-h-20 items-center px-4 pt-4 pb-[max(env(safe-area-inset-bottom),1rem)]">
        {taken ? (
          <ReviewControls onRetake={() => setTaken(null)} onUse={() => props.onUse(taken.photo)} />
        ) : (
          <LiveControls
            shutter={shutter}
            canShoot={camera.status === "live" && countdown === null}
            canSwitch={camera.canSwitch && countdown === null}
            timerOn={timerOn}
            onTimer={() => setTimerOn((isOn) => !isOn)}
            onShoot={() => (timerOn ? shootAfterTimer() : void shoot())}
            onSwitch={camera.switchCamera}
          />
        )}
      </footer>
    </motion.div>
  );
}

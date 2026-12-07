// The opening, the first time the journey opens: a full-screen 16:9 film that hands off to
// the live 3D stadium in the same frame (the clip ends on the scene's own camera shot), then
// steps aside for the journey. Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import { motion, useIsPresent } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useState } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { filmTimeLimitMs, type OpeningChapter, type OpeningPlan } from "./chapter-plan";
import { AiMadeLabel, FilmCaption, Letterbox } from "./FilmDecor";

const OpeningStadium = dynamic(
  () => import("./OpeningStadium").then((module) => module.OpeningStadium),
  { ssr: false },
);

/** How long the live stadium stays before the journey shows, unless someone turns it. */
const liveSeconds = 4;

interface OpeningFilmProps {
  opening: OpeningChapter;
  plan: Exclude<OpeningPlan, "skip">;
  tier: DeviceTier;
  onClose: () => void;
}

export function OpeningFilm({ opening, plan, tier, onClose }: OpeningFilmProps) {
  const [phase, setPhase] = useState<"film" | "live">("film");
  const [isExploring, setIsExploring] = useState(false);
  // While the opening fades out, the stadium holds its last frame instead of drawing new ones.
  const isClosing = !useIsPresent();
  const endFilm = () => (plan === "film-then-live" ? setPhase("live") : onClose());
  const endFilmLater = useEffectEvent(endFilm);
  const closeLater = useEffectEvent(onClose);
  const filmMs = opening.video ? filmTimeLimitMs(opening) : opening.durationSeconds * 1000;

  useEffect(() => {
    if (phase !== "film") return;
    const timer = setTimeout(endFilmLater, filmMs);
    return () => clearTimeout(timer);
  }, [phase, filmMs]);

  useEffect(() => {
    if (phase !== "live" || isExploring) return;
    const timer = setTimeout(closeLater, liveSeconds * 1000);
    return () => clearTimeout(timer);
  }, [phase, isExploring]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && closeLater();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={opening.caption}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div
        className="relative aspect-video overflow-hidden"
        style={{ width: "min(100vw, calc(100dvh * 16 / 9))" }}
        onPointerDown={() => setIsExploring(true)}
      >
        {plan === "film-then-live" && tier !== "flat" && (
          <div className="absolute inset-0">
            <OpeningStadium
              tier={tier}
              flyInSeconds={opening.video ? null : opening.durationSeconds}
              isPaused={isClosing}
            />
          </div>
        )}
        {opening.video && (
          <motion.video
            className="pointer-events-none absolute inset-0 size-full object-cover"
            src={opening.video}
            poster={opening.poster ?? undefined}
            autoPlay
            muted
            playsInline
            onEnded={endFilm}
            onError={endFilm}
            animate={{ opacity: phase === "film" ? 1 : 0 }}
            transition={{ duration: 0.8 }}
          />
        )}
        <Letterbox />
        {opening.video && phase === "film" && <AiMadeLabel />}
        <div className="hidden landscape:block">
          <FilmCaption caption={opening.caption} />
        </div>
      </div>

      {/* On a portrait phone the words sit under the frame, so they never hide the stadium. */}
      <div className="flex min-h-28 flex-col items-center gap-3 px-5 text-center landscape:absolute landscape:inset-x-0 landscape:bottom-6 landscape:min-h-0">
        <motion.p
          className="text-2xl font-bold landscape:hidden"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          {opening.caption}
        </motion.p>
        {phase === "live" && (
          <motion.div
            className="flex flex-col items-center gap-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {!isExploring && <p className="text-sm text-text-quiet">يمكنك تدوير الملعب بالسحب</p>}
            <button className="rounded bg-gold px-6 py-2 font-bold text-night" onClick={onClose}>
              إلى رحلتي
            </button>
          </motion.div>
        )}
      </div>
      <button
        className="absolute end-4 top-4 rounded-full bg-white/10 px-4 py-1.5 text-sm hover:bg-white/20"
        onClick={onClose}
      >
        تخطي
      </button>
    </motion.div>
  );
}

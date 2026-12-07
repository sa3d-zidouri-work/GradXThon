// "Look around from your seat": the whole screen becomes the graduate's own chair on ceremony
// night. On a phone they hold it up and turn to look around (the class seated beside them,
// the guests in the stands, their name on the big screens); anywhere else they drag. A tap
// on any chair or the stands moves them there (sit anywhere, see anyone, seat-spots.ts).
// In Arabic and English. Built on features 12 and 13 (the view from your seat).
// Owner: stream 4 (moments).
"use client";

import { motion } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useState } from "react";
import { CloseIcon } from "@/components/shell/icons";
import type { Graduate, Profile } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import { seatLookWords } from "./seat-look-text";
import { chairSpot, type SittingSpot, standSpot } from "./seat-spots";
import { useSeatGaze } from "./use-seat-gaze";

const SeatLookStadium = dynamic(
  () => import("./SeatLookStadium").then((module) => module.SeatLookStadium),
  { ssr: false },
);

interface SeatLookAroundProps {
  profile: Profile;
  graduate: Graduate | null;
  seat: SeatSpot;
  tier: Exclude<DeviceTier, "flat">;
  onClose: () => void;
}

export function SeatLookAround(props: SeatLookAroundProps) {
  const { profile, graduate, seat, tier, onClose } = props;
  const data = useJourneyData();
  const language = useLanguage();
  const text = seatLookWords(language);
  const [yours] = useState(() => chairSpot(data, seat, seat, graduate !== null, language));
  const [spot, setSpot] = useState<SittingSpot>(yours);
  const { gaze, followsPhone, lookAtStage, faceFrom, dragHandlers } = useSeatGaze(
    yours.shot.position,
    yours.shot.target,
  );
  const sitAt = (next: SittingSpot) => {
    setSpot(next);
    faceFrom(next.shot.position, next.shot.target);
  };

  const closeOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onClose();
  });
  useEffect(() => {
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <motion.div
      role="dialog"
      // Always ceremony night, whatever the page look: its tokens switch to the dark values.
      data-theme="dark"
      aria-modal
      aria-label={text.name}
      className="fixed inset-0 z-50 bg-black text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0 touch-none" {...dragHandlers}>
        <SeatLookStadium
          profile={profile}
          graduate={graduate}
          tier={tier}
          shot={yours.shot}
          eye={spot.shot.position}
          gaze={gaze}
          onSeatTap={(tapped) => sitAt(chairSpot(data, tapped, seat, graduate !== null, language))}
          onStandTap={(point) => sitAt(standSpot(data, [point.x, point.y, point.z], language))}
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-linear-to-b from-black/70 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-12">
        <div>
          <p className="text-xl font-bold text-gold">{text.name}</p>
          <p className="text-sm text-white/85">{spot.caption}</p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label={text.close}
          className="pointer-events-auto flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-linear-to-t from-black/75 to-transparent px-4 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <p className="text-center text-sm text-white/90">
          {followsPhone ? text.turnThePhone : text.drag}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {!spot.isYours && (
            <button
              type="button"
              onClick={() => sitAt(yours)}
              className="pointer-events-auto h-11 rounded-full bg-white/15 px-5 text-sm font-bold backdrop-blur hover:bg-white/25"
            >
              {text.backToYourSeat}
            </button>
          )}
          <button
            type="button"
            onClick={lookAtStage}
            className="pointer-events-auto h-11 rounded-full bg-gold px-5 text-sm font-bold text-brand-deep"
          >
            {text.lookAtStage}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// Opens "look around from your seat" on a tap. The tap also asks an iPhone for the phone's
// tilt, which it only shares after the person allows it. Hidden on devices without 3D. The
// look itself loads only when it is opened, so no page pays for three.js up front.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PlayIcon } from "@/components/shell/icons";
import { findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import { useDeviceTier } from "@/three/world/device-tier";
import { askToSenseTilt } from "../motion-permission";
import { seatLookWords } from "./seat-look-text";

const SeatLookAround = dynamic(
  () => import("./SeatLookAround").then((module) => module.SeatLookAround),
  { ssr: false },
);

const noChanges = () => () => {};

export function SeatLookButton({ seat }: { seat: SeatSpot }) {
  const profile = useJourneyStore((state) => state.profile);
  const tier = useDeviceTier();
  const data = useJourneyData();
  const text = seatLookWords(useLanguage());
  const [isOpen, setIsOpen] = useState(false);
  const isInBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  if (!profile || tier === "flat") return null;

  const open = () => {
    void askToSenseTilt();
    setIsOpen(true);
  };
  return (
    <>
      <button
        type="button"
        onClick={open}
        className="flex items-center gap-1.5 rounded-full bg-gold py-1.5 ps-1.5 pe-3 text-sm font-bold text-brand-deep shadow-[0_0_16px] shadow-gold/50 pointer-coarse:min-h-11"
      >
        <span className="flex size-6 items-center justify-center rounded-full bg-brand-deep text-gold">
          <PlayIcon className="size-3" />
        </span>
        {text.name}
      </button>
      {isInBrowser &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <SeatLookAround
                key="seat-look"
                profile={profile}
                graduate={findGraduate(data, profile)}
                seat={seat}
                tier={tier}
                onClose={() => setIsOpen(false)}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

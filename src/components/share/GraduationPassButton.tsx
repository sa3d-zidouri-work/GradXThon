// "Open my graduation pass": the button under each station that brings up the hologram pass.
// On an iPhone the tap also asks to read the phone's tilt, which the foil follows.
// Feature 26 (story card), as a pass. Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { askToSenseTilt } from "@/components/moments/motion-permission";
import { CapIcon } from "@/components/shell/icons";
import type { Graduate, Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { GraduationPassDialog } from "./GraduationPassDialog";
import { passContent } from "./pass-content";

interface GraduationPassButtonProps {
  profile: Profile;
  graduate: Graduate | null;
}

export function GraduationPassButton({ profile, graduate }: GraduationPassButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const open = () => {
    void askToSenseTilt();
    setIsOpen(true);
  };

  return (
    <>
      <button
        className="flex items-center justify-center gap-2 rounded-lg bg-linear-to-l from-gold via-[#ffe8a3] to-gold px-4 py-3 font-bold text-brand-deep shadow-lg shadow-gold/20 transition hover:brightness-105 active:scale-[0.98]"
        onClick={open}
      >
        <CapIcon className="size-5" />
        افتح بطاقة الخريج
      </button>
      <AnimatePresence>
        {isOpen && (
          <GraduationPassDialog
            content={passContent(getJourneyData(), profile, graduate)}
            onClose={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

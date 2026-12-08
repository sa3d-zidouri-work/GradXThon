// "Open my graduation pass": the button under each station that brings up the hologram pass.
// On an iPhone the tap also asks to read the phone's tilt, which the foil follows. The pass
// is in the chosen language.
// Feature 26 (story card), as a pass. Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { askToSenseTilt } from "@/components/moments/motion-permission";
import { primaryButton } from "@/components/cards/button-styles";
import { CapIcon } from "@/components/shell/icons";
import type { Graduate, Profile } from "@/contracts/domain";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { GraduationPassDialog } from "./GraduationPassDialog";
import { passContent } from "./pass-content";

interface GraduationPassButtonProps {
  profile: Profile;
  graduate: Graduate | null;
}

export function GraduationPassButton({ profile, graduate }: GraduationPassButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();

  const open = () => {
    void askToSenseTilt();
    setIsOpen(true);
  };

  return (
    <>
      <button type="button" className={primaryButton} onClick={open}>
        <CapIcon className="size-5" />
        {t("share.openPass")}
      </button>
      <AnimatePresence>
        {isOpen && (
          <GraduationPassDialog
            content={passContent(data, profile, graduate, language)}
            onClose={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

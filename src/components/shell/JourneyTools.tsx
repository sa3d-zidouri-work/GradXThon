// The journey's tools in one row: time machine, language, light or dark look, easy-read and
// "edit my details", in Arabic and English. Phones show them beside the name; laptops show
// them in the page's top corner, clear of the side column. Features 3, 7 and 43.
// Owner: stream 3 (app shell and cards).
"use client";

import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { EasyReadToggle } from "./EasyReadToggle";
import { IconButton } from "./IconButton";
import { ClockIcon, PencilIcon } from "./icons";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

interface JourneyToolsProps {
  timeMachineOpen: boolean;
  onToggleTimeMachine: () => void;
  className: string;
}

export function JourneyTools({
  timeMachineOpen,
  onToggleTimeMachine,
  className,
}: JourneyToolsProps) {
  const setProfile = useJourneyStore((state) => state.setProfile);
  const t = useT();

  return (
    <div className={`shrink-0 gap-1.5 ${className}`}>
      <IconButton
        label={t("shell.timeMachine")}
        aria-expanded={timeMachineOpen}
        aria-controls="time-machine"
        onClick={onToggleTimeMachine}
      >
        <ClockIcon className="size-5" />
      </IconButton>
      <LanguageToggle />
      <ThemeToggle />
      <EasyReadToggle />
      <IconButton label={t("shell.editDetails")} onClick={() => setProfile(null)}>
        <PencilIcon className="size-5" />
      </IconButton>
    </div>
  );
}

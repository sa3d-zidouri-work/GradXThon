// Who this journey belongs to (name, college, degree, wrapping to a second line rather than
// cut off) and the tools: time machine, language, light or dark look, easy-read and "edit my
// details", in Arabic and English.
// Features 3, 7 and 43. Owner: stream 3 (app shell and cards).
"use client";

import type { College, Profile } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { EasyReadToggle } from "./EasyReadToggle";
import { IconButton } from "./IconButton";
import { ClockIcon, PencilIcon } from "./icons";
import { readableTextColor } from "./readable-text-color";
import { degreeLabel, initialOf } from "./shell-text";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

interface JourneyHeaderProps {
  profile: Profile;
  personName: string;
  college: College | null;
  timeMachineOpen: boolean;
  onToggleTimeMachine: () => void;
}

export function JourneyHeader(props: JourneyHeaderProps) {
  const { profile, personName, college, timeMachineOpen, onToggleTimeMachine } = props;
  const setProfile = useJourneyStore((state) => state.setProfile);
  const t = useT();
  const language = useLanguage();

  return (
    // On narrow phones the tools move to a row of their own, so the name keeps its room.
    <header className="flex flex-wrap items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-12 shrink-0 items-center justify-center rounded-full text-xl font-bold shadow-lg ring-2 ring-ink/30 shadow-black/30"
        style={{
          background: college?.color ?? "var(--gold)",
          color: college ? readableTextColor(college.color) : "var(--on-gold)",
        }}
      >
        {initialOf(personName)}
      </span>
      <div className="min-w-32 flex-1">
        <h1 className="truncate text-lg leading-tight font-bold">
          <span className="sr-only">{t("shell.journeyOf")}</span>
          {personName}
        </h1>
        <p className="line-clamp-2 text-sm text-pretty text-ink-quiet">
          {college?.name} · {degreeLabel(profile.degree, language)}
        </p>
      </div>
      <div className="ms-auto flex shrink-0 gap-1.5">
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
    </header>
  );
}

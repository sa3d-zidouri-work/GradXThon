// Who this journey belongs to (name, college, degree, wrapping to a second line rather than
// cut off), in Arabic and English. On phones the tools sit beside it; laptops show them in
// the page's top corner instead (see JourneyTools).
// Features 3, 7 and 43. Owner: stream 3 (app shell and cards).
"use client";

import type { College, Profile } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { JourneyTools } from "./JourneyTools";
import { readableTextColor } from "./readable-text-color";
import { degreeLabel, initialOf } from "./shell-text";

interface JourneyHeaderProps {
  profile: Profile;
  personName: string;
  college: College | null;
  timeMachineOpen: boolean;
  onToggleTimeMachine: () => void;
}

export function JourneyHeader(props: JourneyHeaderProps) {
  const { profile, personName, college, timeMachineOpen, onToggleTimeMachine } = props;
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
      <JourneyTools
        timeMachineOpen={timeMachineOpen}
        onToggleTimeMachine={onToggleTimeMachine}
        className="ms-auto flex lg:hidden"
      />
    </header>
  );
}

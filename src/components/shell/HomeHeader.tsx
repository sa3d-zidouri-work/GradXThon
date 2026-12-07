// The top of the journey: the university and the class, a greeting with the graduate's name,
// college and degree, the progress bar and the countdown, the shows that play on a tap, and
// three labeled tools (time machine, easy-read, edit my details) plus the judge tour, and the
// language and light/dark switches. Features 3, 6, 7, 34, 43 and 46.
// Owner: stream 3 (app shell and cards).
"use client";

import { OpeningShowButton } from "@/components/chapters/OpeningShowButton";
import { NightFilmButton } from "@/components/moments/night-film/NightFilmButton";
import type { College, Profile } from "@/contracts/domain";
import type { StationView } from "@/contracts/engine";
import { JourneyProgress } from "@/components/progress/JourneyProgress";
import { SettingsToggles } from "@/components/settings/SettingsToggles";
import { useLanguage, useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { CeremonyCountdown } from "./CeremonyCountdown";
import { ClockIcon, PencilIcon, PlayIcon, TextSizeIcon } from "./icons";
import { degreeLabel } from "./shell-text";

interface HomeHeaderProps {
  profile: Profile;
  personName: string;
  college: College | null;
  batch: number;
  stations: StationView[];
  completedIds: string[];
  timeZone: string;
  onSelectStation: (stationId: string) => void;
  ceremonyStartsAt: number;
  now: number;
  timeMachineOpen: boolean;
  onToggleTimeMachine: () => void;
}

const tool =
  "flex h-9 items-center gap-1.5 rounded-full border border-on-brand/25 pointer-coarse:h-10 px-3 text-xs font-medium text-on-brand transition-colors hover:bg-on-brand/10 aria-pressed:bg-on-brand aria-pressed:text-brand aria-expanded:bg-on-brand aria-expanded:text-brand";

export function HomeHeader(props: HomeHeaderProps) {
  const { profile, personName, college } = props;
  const easyRead = useJourneyStore((state) => state.easyRead);
  const setEasyRead = useJourneyStore((state) => state.setEasyRead);
  const setProfile = useJourneyStore((state) => state.setProfile);
  const openSheet = useJourneyStore((state) => state.openSheet);
  const t = useT();
  const language = useLanguage();

  return (
    <header className="flex flex-col gap-4 rounded-3xl bg-brand p-5 text-on-brand sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-on-brand/75">
          {t("shell.universityAndClass", { batch: props.batch })}
        </p>
        <SettingsToggles surface="brand" />
      </div>
      <div>
        <p className="text-2xl font-bold">{t("shell.greeting", { name: personName })}</p>
        <p className="mt-0.5 text-sm text-on-brand/85">
          {college?.name} · {degreeLabel(profile.degree, language)}
        </p>
      </div>

      {/* Wide screens show the same bar above the open station, beside this header. */}
      <div className="lg:hidden">
        <JourneyProgress
          stations={props.stations}
          completedIds={props.completedIds}
          currentId={null}
          now={props.now}
          timeZone={props.timeZone}
          surface="brand"
          onSelect={props.onSelectStation}
        />
      </div>

      <div className="rounded-2xl bg-on-brand/10 px-4 py-3">
        <CeremonyCountdown
          startsAt={props.ceremonyStartsAt}
          now={props.now}
          gender={profile.gender}
          batch={props.batch}
        />
      </div>

      <div className="flex gap-2 *:flex-1 *:basis-0">
        <OpeningShowButton />
        <NightFilmButton />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={tool}
          aria-expanded={props.timeMachineOpen}
          aria-controls="time-machine"
          onClick={props.onToggleTimeMachine}
        >
          <ClockIcon className="size-4" /> {t("shell.timeMachine")}
        </button>
        <button
          type="button"
          className={tool}
          aria-pressed={easyRead}
          onClick={() => setEasyRead(!easyRead)}
        >
          <TextSizeIcon className="size-4" /> {t("shell.easyRead")}
        </button>
        <button type="button" className={tool} onClick={() => setProfile(null)}>
          <PencilIcon className="size-4" /> {t("shell.editDetails")}
        </button>
        <button type="button" className={tool} onClick={() => openSheet("tour")}>
          <PlayIcon className="size-4" /> {t("shell.judgeTour")}
        </button>
      </div>
    </header>
  );
}

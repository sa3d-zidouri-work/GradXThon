// The top of the journey: the university and the class, a greeting with the graduate's name,
// college and degree, the progress bar and the countdown, the shows that play on a tap, and
// the labeled tools (listen to the open station, time machine, easy-read, edit my details)
// plus the judge tour. Features 3, 6, 7, 34, 43 and 46.
// Owner: stream 3 (app shell and cards).
"use client";

import { OpeningShowButton } from "@/components/chapters/OpeningShowButton";
import { NightFilmButton } from "@/components/moments/night-film/NightFilmButton";
import type { College, Profile } from "@/contracts/domain";
import type { StationView } from "@/contracts/engine";
import { ReadAloudButton } from "@/components/cards/ReadAloudButton";
import { JourneyProgress } from "@/components/progress/JourneyProgress";
import { useJourneyStore } from "@/state/journey-store";
import { CeremonyCountdown } from "./CeremonyCountdown";
import { ClockIcon, PencilIcon, PlayIcon, TextSizeIcon } from "./icons";
import { degreeLabels } from "./shell-text";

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
  /** The open station and what "listen" reads for it. */
  stationId: string;
  speechText: string;
  timeMachineOpen: boolean;
  onToggleTimeMachine: () => void;
}

const tool =
  "flex h-9 items-center gap-1.5 rounded-full border border-white/25 px-3 text-xs pointer-coarse:h-10 font-medium text-on-brand transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-brand aria-expanded:bg-white aria-expanded:text-brand";

export function HomeHeader(props: HomeHeaderProps) {
  const { profile, personName, college } = props;
  const easyRead = useJourneyStore((state) => state.easyRead);
  const setEasyRead = useJourneyStore((state) => state.setEasyRead);
  const setProfile = useJourneyStore((state) => state.setProfile);
  const openSheet = useJourneyStore((state) => state.openSheet);

  return (
    <header className="flex flex-col gap-4 rounded-3xl bg-brand p-5 text-on-brand sm:p-6">
      <p className="text-xs text-white/75">
        جامعة الملك فهد للبترول والمعادن · حفل تخرج الدفعة {props.batch}
      </p>
      <div>
        <p className="text-2xl font-bold">أهلًا {personName}</p>
        <p className="mt-0.5 text-sm text-white/85">
          {college?.name} · {degreeLabels[profile.degree]}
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

      <div className="rounded-2xl bg-white/10 px-4 py-3">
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
        <ReadAloudButton key={props.stationId} text={props.speechText} className={tool} />
        <button
          type="button"
          className={tool}
          aria-expanded={props.timeMachineOpen}
          aria-controls="time-machine"
          onClick={props.onToggleTimeMachine}
        >
          <ClockIcon className="size-4" /> آلة الزمن
        </button>
        <button
          type="button"
          className={tool}
          aria-pressed={easyRead}
          onClick={() => setEasyRead(!easyRead)}
        >
          <TextSizeIcon className="size-4" /> قراءة أسهل
        </button>
        <button type="button" className={tool} onClick={() => setProfile(null)}>
          <PencilIcon className="size-4" /> تعديل بياناتي
        </button>
        <button type="button" className={tool} onClick={() => openSheet("tour")}>
          <PlayIcon className="size-4" /> جولة للمحكّمين
        </button>
      </div>
    </header>
  );
}

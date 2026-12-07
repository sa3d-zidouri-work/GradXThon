// The top of the journey: the university and the class, a greeting with the graduate's name,
// college and degree, the progress bar and the countdown, and three labeled tools (time
// machine, easy-read, edit my details) plus the judge tour. Features 3, 6, 7, 43 and 46.
// Owner: stream 3 (app shell and cards).
"use client";

import type { College, Profile } from "@/contracts/domain";
import { useJourneyStore } from "@/state/journey-store";
import { CeremonyCountdown } from "./CeremonyCountdown";
import { ClockIcon, PencilIcon, PlayIcon, TextSizeIcon } from "./icons";
import { degreeLabels } from "./shell-text";

interface HomeHeaderProps {
  profile: Profile;
  personName: string;
  college: College | null;
  batch: number;
  completed: number;
  total: number;
  ceremonyStartsAt: number;
  now: number;
  timeMachineOpen: boolean;
  onToggleTimeMachine: () => void;
}

const tool =
  "flex h-9 items-center gap-1.5 rounded-full border border-white/25 px-3 text-xs font-medium text-on-brand transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-brand aria-expanded:bg-white aria-expanded:text-brand";

export function HomeHeader(props: HomeHeaderProps) {
  const { profile, personName, college, completed, total } = props;
  const easyRead = useJourneyStore((state) => state.easyRead);
  const setEasyRead = useJourneyStore((state) => state.setEasyRead);
  const setProfile = useJourneyStore((state) => state.setProfile);
  const openSheet = useJourneyStore((state) => state.openSheet);
  const percent = Math.round((completed / total) * 100);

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

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-sm">
          <span>
            أنجزت <strong className="tabular-nums">{completed}</strong> من {total} محطة
          </span>
          <span className="text-white/75 tabular-nums">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="تقدمك في الرحلة"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completed}
          className="h-2 overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full bg-[#9fd3b5] transition-[width] duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white/10 px-4 py-3">
        <CeremonyCountdown
          startsAt={props.ceremonyStartsAt}
          now={props.now}
          gender={profile.gender}
          batch={props.batch}
        />
      </div>

      <div className="flex flex-wrap gap-2">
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

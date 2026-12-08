// The live family companion on the family page: on ceremony night (or in the preview) one
// card says where the graduate is right now, counts the line down to their turn, sounds the
// "get the camera ready" alert two minutes before it and celebrates the moment itself. In
// Arabic or English.
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
"use client";

import { useEffect } from "react";
import { CelebrationBurst } from "@/components/moments/CelebrationBurst";
import type { Graduate, Profile } from "@/contracts/domain";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { soundCameraAlert } from "./camera-alert";
import { CompanionSteps } from "./CompanionSteps";
import { CompanionTeaser } from "./CompanionTeaser";
import { getFamilyCompanion, getFamilyTurn } from "./family-companion";
import { companionWords, minutesAndSeconds } from "./family-companion-text";
import type { NightPreview } from "./use-night-preview";
import { useScreenAwake } from "./use-screen-awake";

/** "Ahead of him in the procession:", or of his college when the turn is the college's. */
function aheadKey(isOwn: boolean, isFemale: boolean) {
  if (isOwn) return isFemale ? "share.aheadOfHer" : "share.aheadOfHim";
  return isFemale ? "share.aheadOfHerCollege" : "share.aheadOfHisCollege";
}

/** The celebration may start this long after the turn, for a family that looks up late. */
const CELEBRATION_WINDOW_MS = 60_000;

interface FamilyCompanionProps {
  profile: Profile;
  graduate: Graduate | null;
  /** The graduate's first name, or "your graduate". */
  who: string;
  /** The moment to show: the real one, or the previewed one. */
  time: number;
  preview: NightPreview;
  collegeColor?: string;
}

export function FamilyCompanion(props: FamilyCompanionProps) {
  const { profile, graduate, who, time, preview, collegeColor } = props;
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const { timeZone, batch } = data.meta;
  const isFemale = profile.gender === "female";
  const companion = getFamilyCompanion(data, profile, graduate, time);
  const stage = companion?.stage;

  useScreenAwake(companion !== null);
  useEffect(() => {
    if (stage === "get-ready") soundCameraAlert();
  }, [stage]);

  if (!companion) {
    const hasTurn = getFamilyTurn(data, profile, graduate) !== null;
    return (
      <CompanionTeaser
        who={who}
        isFemale={isFemale}
        onPreview={hasTurn ? preview.start : undefined}
      />
    );
  }

  const words = companionWords(data, companion, { who, isFemale, graduate }, language);
  const { turn, placesAhead } = companion;
  const isUrgent = stage === "get-ready" || stage === "on-stage";
  const isCelebrating =
    turn !== null && time >= turn.startsAt && time < turn.endsAt + CELEBRATION_WINDOW_MS;
  const lineDone = turn && placesAhead !== null ? 1 - placesAhead / (turn.positionInLine || 1) : 0;

  return (
    <section
      aria-label={t("share.liveLabel")}
      className="relative flex flex-col gap-3 rounded-lg border border-brand bg-card p-4 shadow-lg shadow-brand-deep/10"
    >
      {stage === "get-ready" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 animate-pulse rounded-lg ring-4 ring-gold motion-reduce:animate-none"
        />
      )}
      <div className="flex items-center gap-2 text-sm">
        {preview.isPlaying ? (
          <span className="rounded-full bg-brand px-2 py-0.5 font-bold text-on-brand">
            {t("share.preview")}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 font-bold text-red">
            <span aria-hidden className="size-2.5 rounded-full bg-red" />
            {t("share.live")}
          </span>
        )}
        <span className="text-ink-quiet">{t("share.whereNow", { who })}</span>
        <span className="ms-auto text-ink-quiet tabular-nums">
          {formatInZone(time, timeZone, { timeStyle: "short" }, localeOf(language))}
        </span>
      </div>

      <div aria-live="assertive">
        <h2 className={`text-2xl font-bold ${isUrgent ? "text-brand" : ""}`}>{words.headline}</h2>
        <p>{words.detail}</p>
      </div>

      {stage === "get-ready" && turn && (
        <p className="text-5xl font-bold text-brand tabular-nums" dir="ltr">
          {minutesAndSeconds(turn.startsAt, time)}
        </p>
      )}

      {turn && placesAhead !== null && placesAhead > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-sm">
            {t(aheadKey(turn.isOwn, isFemale))}{" "}
            <strong className="text-lg tabular-nums">{placesAhead}</strong>
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-subtle">
            <div className="h-full rounded-full bg-gold" style={{ width: `${lineDone * 100}%` }} />
          </div>
        </div>
      )}

      {companion.onStageCollege && stage === "in-line" && (
        <p className="text-sm text-brand">
          {t("share.onStageNow", { college: companion.onStageCollege })}
        </p>
      )}

      <CompanionSteps steps={companion.steps} timeZone={timeZone} />

      <div className="flex flex-wrap items-center gap-3 text-sm text-ink-quiet">
        <p className="min-w-0 flex-1">{t("share.companionNote")}</p>
        <button
          type="button"
          onClick={preview.isPlaying ? preview.stop : soundCameraAlert}
          className="min-h-11 rounded-full border border-brand px-4 text-brand"
        >
          {preview.isPlaying ? t("share.endPreview") : t("share.tryAlert")}
        </button>
      </div>

      {isCelebrating && (
        <CelebrationBurst
          key={turn.startsAt}
          size="finale"
          words={{
            headline: t("share.celebrationHeadline"),
            detail: t("share.celebrationDetail", { who, batch }),
          }}
          collegeColor={collegeColor}
          throwsCaps={isFemale}
          seed={turn.positionInLine}
        />
      )}
    </section>
  );
}

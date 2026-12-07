// The family page's content: the live companion for ceremony night, the countdown, the date
// and place, the guest gates, where the graduate sits (with the live 3D stadium), their
// moment on stage, and where to meet after, in the chosen language.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import dynamic from "next/dynamic";
import type { Profile } from "@/contracts/domain";
import { findCollege, findGraduate, getCountdown, getStationViews, getYourMoment } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useDeviceTier } from "@/three/world/device-tier";
import { FamilyCompanion } from "./FamilyCompanion";
import { getFamilyTurn } from "./family-companion";
import { detailLabelKeys } from "./guest-labels";
import { GuestGuide } from "./GuestGuide";
import { useNightPreview } from "./use-night-preview";
import { zoneLocale } from "./zone-locale";

const SeatingScene = dynamic(
  () => import("@/three/stadium/SeatingScene").then((module) => module.SeatingScene),
  { ssr: false },
);

/** The station whose 3D scene is the stadium seating (see src/registry/station-extras.tsx). */
const SEATING_STATION_ID = "seating";

export function FamilyGuide({ profile, now }: { profile: Profile; now: number }) {
  const data = useJourneyData();
  const language = useLanguage();
  const locale = zoneLocale(language);
  const t = useT();
  const { meta } = data;
  const tier = useDeviceTier();
  const graduate = findGraduate(data, profile);
  const college = findCollege(data, profile.collegeCode);
  const preview = useNightPreview(now, getFamilyTurn(data, profile, graduate)?.startsAt ?? null);
  /** The moment the whole page shows: the previewed night while the preview plays. */
  const time = preview.time;
  const views = getStationViews(data, profile, time);
  const seating = views.find((station) => station.id === SEATING_STATION_ID);
  const lastStation = views[views.length - 1];
  const countdown = getCountdown(meta.ceremonyStartsAt, time);
  const moment = getYourMoment(data, graduate);
  const isFemale = profile.gender === "female";
  const who =
    profile.name?.split(/\s+/)[0] ??
    t(isFemale ? "share.yourGraduateFemale" : "share.yourGraduateMale");
  const at = (moment: number) =>
    formatInZone(moment, meta.timeZone, { dateStyle: "full", timeStyle: "short" }, locale);
  const seat = graduate
    ? t("share.seatWithZone", {
        row: graduate.seat.row,
        number: graduate.seat.number,
        zone: graduate.seat.zone,
      })
    : "";

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <header className="flex flex-col gap-1">
        <p className="text-brand">{t("share.familyGuideHeading", { batch: meta.batch })}</p>
        <h1 className="text-2xl font-bold first-letter:uppercase">{profile.name ?? who}</h1>
        {college && (
          <p
            className="flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-sm"
            style={{ borderColor: college.color }}
          >
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ background: college.color }}
            />
            {college.name}
          </p>
        )}
      </header>

      <FamilyCompanion
        profile={profile}
        graduate={graduate}
        who={who}
        time={time}
        preview={preview}
        collegeColor={college?.color}
      />

      <section
        className="rounded-lg border border-line bg-card p-4"
        aria-label={t("share.dateSection")}
      >
        <p className="text-lg font-bold">
          {countdown.isOver
            ? t("share.ceremonyStarted")
            : t("share.ceremonyCountdown", {
                days: countdown.days,
                hours: countdown.hours,
                minutes: countdown.minutes,
              })}
        </p>
        <p>{at(meta.ceremonyStartsAt)}</p>
        <p className="text-ink-quiet">{meta.venue}</p>
      </section>

      <section className="rounded-lg border border-line p-4">
        <h2 className="mb-2 text-lg font-bold">{t("share.guestGuide")}</h2>
        <GuestGuide stations={data.stations} />
      </section>

      <section className="flex flex-col gap-2 rounded-lg border border-line p-4">
        <h2 className="text-lg font-bold">
          {t(isFemale ? "share.whereSitsFemale" : "share.whereSitsMale", { who })}
        </h2>
        <p>{t("share.sitsOnField", { college: college?.name ?? "", seat })}</p>
        {seating && (
          <div className="h-72 overflow-hidden rounded-lg border border-line">
            <SeatingScene
              station={seating}
              profile={profile}
              graduate={graduate}
              tier={tier}
              now={time}
            />
          </div>
        )}
      </section>

      {moment && (
        <section className="rounded-lg border border-brand p-4">
          <h2 className="text-lg font-bold text-brand">
            {t(isFemale ? "share.momentTitleFemale" : "share.momentTitleMale")}
          </h2>
          <p>
            {t(isFemale ? "share.momentDetailFemale" : "share.momentDetailMale", {
              time: formatInZone(moment.startsAt, meta.timeZone, { timeStyle: "short" }, locale),
              position: moment.positionInLine + 1,
            })}
          </p>
          {moment.isEstimate && (
            <p className="text-sm text-ink-quiet">{t("share.estimatedTime")}</p>
          )}
        </section>
      )}

      {lastStation.details && (
        <section className="rounded-lg border border-line p-4">
          <h2 className="mb-2 text-lg font-bold">{lastStation.title}</h2>
          <dl>
            {Object.entries(lastStation.details).map(([key, value]) => (
              <div key={key}>
                <dt className="text-sm text-ink-quiet">
                  {detailLabelKeys[key] ? t(detailLabelKeys[key]) : key}
                </dt>
                <dd>{Array.isArray(value) ? value.join(t("share.listJoiner")) : value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </main>
  );
}

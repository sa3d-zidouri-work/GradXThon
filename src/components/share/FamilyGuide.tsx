// The family page's content: the countdown, the date and place, the guest gates, where the
// graduate sits (with the live 3D stadium), their moment on stage, and where to meet after.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import dynamic from "next/dynamic";
import { detailLabels } from "@/components/cards/detail-labels";
import type { Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { findCollege, findGraduate, getCountdown, getStationViews, getYourMoment } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { useDeviceTier } from "@/three/world/device-tier";
import { GuestGuide } from "./GuestGuide";

const SeatingScene = dynamic(
  () => import("@/three/stadium/SeatingScene").then((module) => module.SeatingScene),
  { ssr: false },
);

/** The station whose 3D scene is the stadium seating (see src/registry/station-extras.tsx). */
const SEATING_STATION_ID = "seating";

export function FamilyGuide({ profile, now }: { profile: Profile; now: number }) {
  const data = getJourneyData();
  const { meta } = data;
  const tier = useDeviceTier();
  const graduate = findGraduate(data, profile);
  const college = findCollege(data, profile.collegeCode);
  const views = getStationViews(data, profile, now);
  const seating = views.find((station) => station.id === SEATING_STATION_ID);
  const lastStation = views[views.length - 1];
  const countdown = getCountdown(meta.ceremonyStartsAt, now);
  const moment = getYourMoment(data, graduate);
  const isFemale = profile.gender === "female";
  const who = profile.name?.split(/\s+/)[0] ?? (isFemale ? "خريجتكم" : "خريجكم");
  const at = (moment: number) =>
    formatInZone(moment, meta.timeZone, { dateStyle: "full", timeStyle: "short" });

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <header className="flex flex-col gap-1">
        <p className="text-gold">دليل العائلة · حفل تخرج الدفعة {meta.batch}</p>
        <h1 className="text-2xl font-bold">{profile.name ?? who}</h1>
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

      <section className="rounded-lg border border-line bg-night-raised p-4" aria-label="الموعد">
        <p className="text-lg font-bold">
          {countdown.isOver
            ? "بدأ الحفل"
            : `${countdown.days} يوم ${countdown.hours} ساعة ${countdown.minutes} دقيقة على الحفل`}
        </p>
        <p>{at(meta.ceremonyStartsAt)}</p>
        <p className="text-text-quiet">{meta.venue}</p>
      </section>

      <section className="rounded-lg border border-line p-4">
        <h2 className="mb-2 text-lg font-bold">دليل الضيوف</h2>
        <GuestGuide stations={data.stations} />
      </section>

      <section className="flex flex-col gap-2 rounded-lg border border-line p-4">
        <h2 className="text-lg font-bold">
          أين {isFemale ? "تجلس" : "يجلس"} {who}؟
        </h2>
        <p>
          في أرض الملعب مع {college?.name}
          {graduate &&
            `، الصف ${graduate.seat.row}، المقعد ${graduate.seat.number} (${graduate.seat.zone})`}
          .
        </p>
        {seating && (
          <div className="h-72 overflow-hidden rounded-lg border border-line">
            <SeatingScene
              station={seating}
              profile={profile}
              graduate={graduate}
              tier={tier}
              now={now}
            />
          </div>
        )}
      </section>

      {moment && (
        <section className="rounded-lg border border-gold p-4">
          <h2 className="text-lg font-bold text-gold">
            لحظة {isFemale ? "صعودها" : "صعوده"} إلى المنصة
          </h2>
          <p>
            قرابة {formatInZone(moment.startsAt, meta.timeZone, { timeStyle: "short" })}، و
            {isFemale ? "ترتيبها" : "ترتيبه"} في المسيرة {moment.positionInLine + 1}.
          </p>
          {moment.isEstimate && <p className="text-sm text-text-quiet">وقت تقديري.</p>}
        </section>
      )}

      {lastStation.details && (
        <section className="rounded-lg border border-line p-4">
          <h2 className="mb-2 text-lg font-bold">{lastStation.title}</h2>
          <dl>
            {Object.entries(lastStation.details).map(([key, value]) => (
              <div key={key}>
                <dt className="text-sm text-text-quiet">{detailLabels[key] ?? key}</dt>
                <dd>{Array.isArray(value) ? value.join("، ") : value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </main>
  );
}

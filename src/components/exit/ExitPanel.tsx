// After station: the graduate's way out in three steps (the march ends at the exit gate at
// your college's time, then your exit path to your family for photos, then the safe path to
// the bus) and the bus card for the ride home, in Arabic and English. Features 22 (and 20 for
// the ride home). Owner: stream 7.
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getExitWindow } from "@/engine";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { BoldText } from "./BoldText";
import { BusCard } from "./BusCard";
import { busCardCode, cardHolderName } from "./bus-card-code";
import { getPhotoWindow } from "./exit-waves";
import { minutesText } from "./minutes-text";
import { PlaceCompass } from "./PlaceCompass";
import { findRideHome, findYourExitName } from "./your-exit";
import { findYourPlan } from "./your-plan";

/** Minutes left before a moment, when it is less than three hours away. */
function minutesUntil(moment: number, now: number): number | null {
  const minutes = Math.ceil((moment - now) / 60_000);
  return minutes > 0 && minutes <= 180 ? minutes : null;
}

export function ExitPanel({ profile, graduate, now }: StationPanelProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const time = (moment: number) =>
    formatInZone(moment, data.meta.timeZone, { timeStyle: "short" }, localeOf(language));
  const exitName = findYourExitName(data, profile, graduate);
  const yourWave = getExitWindow(data, profile);
  const leavesIn = yourWave && minutesUntil(yourWave.leaveAt, now);
  const photos = getPhotoWindow(data, profile);
  const { lot, bus, exit: plan } = findYourPlan(data, profile, graduate);
  const rideHome = plan && findRideHome(data, plan, bus, lot);
  if (!exitName) return null;

  return (
    <section
      aria-label={t("exit.exitPlanTitle")}
      className="flex flex-col gap-3 rounded-lg border border-line p-3"
    >
      <h3 className="font-bold">{t("exit.exitPlanTitle")}</h3>
      <ol className="flex flex-col gap-2">
        <li className="flex gap-3">
          <span className="font-bold text-brand tabular-nums">1</span>
          <span>
            <BoldText
              text={t("exit.leaveThrough", {
                exitName,
                wave: yourWave
                  ? t("exit.withYourCollege", {
                      time: time(yourWave.leaveAt),
                      leavesIn: leavesIn
                        ? t("exit.leavesIn", { minutes: minutesText(language, leavesIn) })
                        : "",
                    })
                  : "",
              })}
            />
          </span>
        </li>
        {plan && (
          <li className="flex gap-3">
            <span className="font-bold text-brand tabular-nums">2</span>
            <span>
              <BoldText
                text={t("exit.meetFamily", {
                  place: plan.meetingPoint.name,
                  photos: photos
                    ? t("exit.photoTime", { from: time(photos.from), to: time(photos.to) })
                    : "",
                })}
              />
            </span>
          </li>
        )}
        {plan && (
          <li className="flex gap-3">
            <span className="font-bold text-brand tabular-nums">3</span>
            <span>{t("exit.walkToBus")}</span>
          </li>
        )}
      </ol>
      {plan && <PlaceCompass target={plan.meetingPoint.position} name={plan.meetingPoint.name} />}
      {rideHome && (
        <BusCard
          bus={rideHome}
          lot={lot}
          holderName={cardHolderName(language, data.meta.batch, profile, graduate)}
          code={busCardCode(data.meta.batch, profile, rideHome)}
          boardWords={t("exit.rideBackFrom")}
        />
      )}
    </section>
  );
}

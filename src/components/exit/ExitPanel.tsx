// After station: the graduate's way out in three steps (the march ends at the exit gate at
// your college's time, then your exit path to your family for photos, then the safe path to
// the bus) and the bus card for the ride home. Features 22 (and 20 for the ride home). Owner: stream 7.
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { getExitWindow } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { arabicMinutes } from "./arabic-minutes";
import { BusCard } from "./BusCard";
import { busCardCode, cardHolderName } from "./bus-card-code";
import { EstimateNote } from "./EstimateNote";
import { getPhotoWindow } from "./exit-waves";
import { PlaceCompass } from "./PlaceCompass";
import { findRideHome, findYourExitName } from "./your-exit";
import { findYourPlan } from "./your-plan";

/** Minutes left before a moment, when it is less than three hours away. */
function minutesUntil(moment: number, now: number): number | null {
  const minutes = Math.ceil((moment - now) / 60_000);
  return minutes > 0 && minutes <= 180 ? minutes : null;
}

export function ExitPanel({ profile, graduate, now }: StationPanelProps) {
  const data = getJourneyData();
  const time = (moment: number) => formatInZone(moment, data.meta.timeZone, { timeStyle: "short" });
  const exitName = findYourExitName(data, profile, graduate);
  const yourWave = getExitWindow(data, profile);
  const leavesIn = yourWave && minutesUntil(yourWave.leaveAt, now);
  const photos = getPhotoWindow(data, profile);
  const { lot, bus, exit: plan } = findYourPlan(data, profile, graduate);
  const rideHome = plan && findRideHome(data, plan, bus, lot);
  if (!exitName) return null;

  return (
    <section
      aria-label="خطة خروجك"
      className="flex flex-col gap-3 rounded-lg border border-line p-3"
    >
      <h3 className="font-bold">خطة خروجك</h3>
      <ol className="flex flex-col gap-2">
        <li className="flex gap-3">
          <span className="font-bold text-brand">١</span>
          <span>
            تنتهي مسيرتك عند <b>بوابة الخروج</b>
            {yourWave && (
              <>
                {" "}
                مع كليتك نحو الساعة <b>{time(yourWave.leaveAt)}</b>
                {leavesIn && <> (بعد {arabicMinutes(leavesIn)})</>}
              </>
            )}
            ، ثم اسلك <b>{exitName}</b>.
          </span>
        </li>
        {plan && (
          <li className="flex gap-3">
            <span className="font-bold text-brand">٢</span>
            <span>
              التقِ بأهلك عند <b>{plan.meetingPoint.name}</b>
              {photos && (
                <>
                  ، ووقت التصوير لكليتك من {time(photos.from)} إلى {time(photos.to)}
                </>
              )}
              .
            </span>
          </li>
        )}
        {plan && (
          <li className="flex gap-3">
            <span className="font-bold text-brand">٣</span>
            <span>
              امشوا معًا عبر المسار الآمن المضاء على الخريطة إلى محطة الحافلة، ولا تمشوا على الطريق.
            </span>
          </li>
        )}
      </ol>
      {plan && <PlaceCompass target={plan.meetingPoint.position} name={plan.meetingPoint.name} />}
      {rideHome && (
        <BusCard
          bus={rideHome}
          lot={lot}
          holderName={cardHolderName(data.meta.batch, profile, graduate)}
          code={busCardCode(data.meta.batch, profile, rideHome)}
          boardWords="ارجع بالحافلة من"
        />
      )}
      {(yourWave?.isEstimate || data.campus.estimate) && (
        <EstimateNote>مواعيد الخروج ونقاط اللقاء تقديرية حتى يعتمدها المنظمون.</EstimateNote>
      )}
    </section>
  );
}

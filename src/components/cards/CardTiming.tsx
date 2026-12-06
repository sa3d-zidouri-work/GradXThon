// "When": is the station open now, when does it open or close, and the next appointment, each
// with how far away it is. Requirement: next appointment. Feature 4.
// Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { CalendarIcon, ClockIcon } from "@/components/shell/icons";
import { formatInZone } from "@/lib/time-zone";
import { relativeTime } from "./relative-time";

interface CardTimingProps {
  station: StationView;
  now: number;
  timeZone: string;
}

function statusLine(station: StationView, now: number): string {
  if (station.status === "open") return `مفتوحة الآن، تُغلق ${relativeTime(station.closesAt, now)}`;
  if (station.status === "upcoming") return `تفتح ${relativeTime(station.opensAt, now)}`;
  return `انتهت ${relativeTime(station.closesAt, now)}`;
}

export function CardTiming({ station, now, timeZone }: CardTimingProps) {
  const fullDate = (moment: number) =>
    formatInZone(moment, timeZone, { weekday: "long", day: "numeric", month: "long" }) +
    " · " +
    formatInZone(moment, timeZone, { timeStyle: "short" });
  const statusMoment = station.status === "upcoming" ? station.opensAt : station.closesAt;
  const deadline = station.nextDeadline;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex gap-3 rounded-2xl bg-night p-4">
        <ClockIcon className="mt-0.5 size-5 shrink-0 text-gold" />
        <div>
          <p className="font-semibold">{statusLine(station, now)}</p>
          <p className="text-sm text-text-quiet">{fullDate(statusMoment)}</p>
        </div>
      </div>
      {deadline && (
        <div className="flex gap-3 rounded-2xl bg-night p-4">
          <CalendarIcon className="mt-0.5 size-5 shrink-0 text-gold" />
          <div>
            <p className="font-semibold">
              {deadline.label}{" "}
              <span className="font-normal text-gold">{relativeTime(deadline.at, now)}</span>
            </p>
            <p className="text-sm text-text-quiet">{fullDate(deadline.at)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// "When": is the station open now, when does it open or close, and the next appointment, each
// with how far away it is (kept on one line, so "يومًا" never wraps alone). A lone tile takes
// the whole row. Requirement: next appointment. Feature 4. Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { CalendarIcon, ClockIcon } from "@/components/shell/icons";
import { formatInZone } from "@/lib/time-zone";
import { relativeTime } from "./relative-time";

interface CardTimingProps {
  station: StationView;
  now: number;
  timeZone: string;
}

const statusWords: Record<StationView["status"], string> = {
  open: "مفتوحة الآن، تُغلق",
  upcoming: "تفتح",
  done: "انتهت",
};

/** "خلال 115 يومًا" as one unbreakable phrase. */
function Distance({ at, now, className = "" }: { at: number; now: number; className?: string }) {
  return <span className={`whitespace-nowrap ${className}`}>{relativeTime(at, now)}</span>;
}

export function CardTiming({ station, now, timeZone }: CardTimingProps) {
  const fullDate = (moment: number) =>
    formatInZone(moment, timeZone, { weekday: "long", day: "numeric", month: "long" }) +
    " · " +
    formatInZone(moment, timeZone, { timeStyle: "short" });
  const statusMoment = station.status === "upcoming" ? station.opensAt : station.closesAt;
  const deadline = station.nextDeadline;

  return (
    <div className={`grid gap-3 ${deadline ? "sm:grid-cols-2" : ""}`}>
      <div className="flex gap-3 rounded-2xl bg-page p-4">
        <ClockIcon className="mt-0.5 size-5 shrink-0 text-brand" />
        <div>
          <p className="font-semibold">
            {statusWords[station.status]} <Distance at={statusMoment} now={now} />
          </p>
          <p className="text-sm text-ink-quiet">{fullDate(statusMoment)}</p>
        </div>
      </div>
      {deadline && (
        <div className="flex gap-3 rounded-2xl bg-page p-4">
          <CalendarIcon className="mt-0.5 size-5 shrink-0 text-brand" />
          <div>
            <p className="font-semibold">
              {deadline.label}{" "}
              <Distance at={deadline.at} now={now} className="font-normal text-brand" />
            </p>
            <p className="text-sm text-ink-quiet">{fullDate(deadline.at)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

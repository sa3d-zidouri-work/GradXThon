// The ceremony night on one clock: gates open, last arrivals, start, procession, end and the
// transfer home. Every time comes from the data (crowd.json, stations.json, procession.json),
// so live mode (feature 42), exit windows (feature 23) and the arrival advisor (feature 49)
// always agree. Owner: stream 2 (journey engine).
import type { EpochMs, JourneyData } from "@/contracts/domain";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";
import { getProcessionLineUp, getStageCrossingAt } from "./line-up";

export interface CeremonyNight {
  /** The first visitor arrival slot in crowd.json. */
  gatesOpenAt: EpochMs;
  /** The last arrival slot: the final arrivals take their seats. */
  lastArrivalsAt: EpochMs;
  startsAt: EpochMs;
  processionStartsAt: EpochMs;
  /** When the last place in the line has crossed the stage. */
  processionEndsAt: EpochMs;
  /** The ceremony station's closing time, or the end of the procession if that is later. */
  endsAt: EpochMs;
  /** When the transfer from campus is over (crowd.json exit.transferMinutes). */
  transferEndsAt: EpochMs;
}

/** A local time such as "16:00" on the ceremony day, as an exact moment. */
export function onCeremonyDay(data: JourneyData, localTime: string): EpochMs {
  const { ceremonyStartsAt, timeZone } = data.meta;
  const isoDate = { year: "numeric", month: "2-digit", day: "2-digit" } as const;
  const day = formatInZone(ceremonyStartsAt, timeZone, isoDate, "en-CA");
  return zonedLocalToEpoch(`${day}T${localTime}`, timeZone);
}

/**
 * The ceremony station is the one that opens when the ceremony starts (the certificate
 * station in stations.json); its closing time is when the ceremony ends.
 */
function ceremonyStationClosesAt(data: JourneyData): EpochMs | null {
  const station = data.stations.find(
    (candidate) => candidate.opensAt === data.meta.ceremonyStartsAt,
  );
  return station?.closesAt ?? null;
}

export function getCeremonyNight(data: JourneyData): CeremonyNight {
  const startsAt = data.meta.ceremonyStartsAt;
  const [firstSlot, lastSlot] = [data.crowd.arrival[0], data.crowd.arrival.at(-1)];
  const processionEndsAt = getStageCrossingAt(data, getProcessionLineUp(data).length);
  const endsAt = Math.max(ceremonyStationClosesAt(data) ?? processionEndsAt, processionEndsAt);
  return {
    gatesOpenAt: firstSlot ? onCeremonyDay(data, firstSlot.time) : startsAt,
    lastArrivalsAt: lastSlot ? onCeremonyDay(data, lastSlot.time) : startsAt,
    startsAt,
    processionStartsAt: getStageCrossingAt(data, 0),
    processionEndsAt,
    endsAt,
    transferEndsAt: endsAt + data.crowd.exit.transferMinutes * 60_000,
  };
}

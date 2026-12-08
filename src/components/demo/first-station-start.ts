// Where "start at station 1" drops a judge: the organizers' first sample graduate, on the
// moment station 1 becomes today's station, with station 1 open. Plain TypeScript, tested.
// Organizers' pitch order, step 2 (enter as a graduate at station 1). Owner: integration (demo).
import type { JourneyData, Profile } from "@/contracts/domain";
import { getTodayStartTimes, profileFromGraduate } from "@/engine";

/** A minute after the station opens, so it is clearly open. */
const SETTLE_MS = 60_000;

export interface FirstStationStart {
  profile: Profile;
  moment: number;
  stationId: string;
}

export function firstStationStart(data: JourneyData): FirstStationStart | null {
  const graduate = data.graduates[0];
  const firstStation = [...data.stations].sort((a, b) => a.order - b.order)[0];
  if (!graduate || !firstStation) return null;
  const opensAt = getTodayStartTimes(data.stations)[firstStation.id] ?? firstStation.opensAt;
  return {
    profile: profileFromGraduate(graduate),
    moment: opensAt + SETTLE_MS,
    stationId: firstStation.id,
  };
}

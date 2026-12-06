// What the campus scene shows on each station: which lot and bus line light up, and the
// places the camera visits in turn (your lot, then your stop, then your line...).
// Features 16, 21, 24. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData, Profile } from "@/contracts/domain";
import { findYourPlan, type YourPlan } from "@/components/exit/your-plan";

export interface CampusView {
  yourLotId: string | null;
  yourLineId: string | null;
  /** Groups of places the camera frames one after another; it rests on the last group. */
  cameraStops: GroundPoint[][];
}

function stadiumOutline(data: JourneyData): GroundPoint[] {
  const { length, width } = data.seating.field;
  return [
    [-length / 2, -width / 2],
    [length / 2, width / 2],
  ];
}

/** For each station id in stations.json that shows the campus, the places to visit. */
const placesByStationId: Record<
  string,
  (plan: YourPlan, stadium: GroundPoint[]) => GroundPoint[][]
> = {
  parking: ({ lot }, stadium) => [lot?.polygon ?? [], [...(lot?.polygon ?? []), ...stadium]],
  buses: ({ bus }) => [bus ? [bus.pickup.position] : [], bus?.line.path ?? []],
};

export function getCampusView(data: JourneyData, profile: Profile, stationId: string): CampusView {
  const plan = findYourPlan(data, profile.gender);
  const stadium = stadiumOutline(data);
  const places = placesByStationId[stationId]?.(plan, stadium) ?? [];
  const cameraStops = places.filter((group) => group.length > 0);
  return {
    yourLotId: plan.lot?.id ?? null,
    yourLineId: plan.bus?.line.id ?? null,
    cameraStops: cameraStops.length > 0 ? cameraStops : [stadium],
  };
}

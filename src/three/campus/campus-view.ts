// What the campus scene shows on each station: which lot and bus line light up, the walking
// paths and pins to draw, whether the exit crowd plays, and the places the camera visits in
// turn. Features 16, 18, 21 to 24. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { findYourPlan, type YourPlan } from "@/components/exit/your-plan";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { centerOf, pathPieces } from "./ground-geometry";

export interface CampusPin {
  at: GroundPoint;
  name: string;
}

export interface CampusView {
  yourLotId: string | null;
  yourLineId: string | null;
  walkPaths: GroundPoint[][];
  pins: CampusPin[];
  showsExitCrowd: boolean;
  /** The route walk mode follows: gathering building, gate, then your seat. */
  walkRoute: GroundPoint[];
  /** Groups of places the camera frames one after another; it rests on the last group. */
  cameraStops: GroundPoint[][];
  /** Everything the station is about, for the flat map, which can show it all at once. */
  mapFocus: GroundPoint[];
}

/** Long bus routes are followed in pieces about this long, so the camera stays close. */
const metersPerRoutePiece = 380;

type StationLayers = Pick<
  CampusView,
  "walkPaths" | "pins" | "showsExitCrowd" | "walkRoute" | "cameraStops"
>;

function stadiumOutline(data: JourneyData): GroundPoint[] {
  const { length, width } = data.seating.field;
  return [
    [-length / 2, -width / 2],
    [length / 2, width / 2],
  ];
}

interface Visitor {
  profile: Profile;
  graduate: Graduate | null;
}

function gateLayers(
  data: JourneyData,
  { arrival }: YourPlan,
  { profile, graduate }: Visitor,
): Partial<StationLayers> {
  if (!arrival) return {};
  const building = data.campus.buildings.find((each) => each.id === arrival.gatheringBuildingId);
  const gate = data.seating.gates.find((each) => each.id === arrival.gateId);
  const gateName = data.meta.gates.find((each) => each.id === arrival.gateId)?.name;
  const pins: CampusPin[] = [];
  if (building) pins.push({ at: centerOf(building.footprint), name: building.name });
  if (gate && gateName) pins.push({ at: gate.position, name: gateName });
  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const toSeat: GroundPoint[] = [
    ...(gate ? [gate.position] : []),
    ...(seat ? [[seat.x, seat.z] as GroundPoint] : []),
  ];
  return {
    walkPaths: [arrival.walkPath],
    walkRoute: [...arrival.walkPath, ...toSeat],
    pins,
    cameraStops: [
      building?.footprint ?? [],
      [...arrival.walkPath, ...(gate ? [gate.position] : [])],
    ],
  };
}

function afterLayers(data: JourneyData, { exit }: YourPlan): Partial<StationLayers> {
  const allPlans = data.campus.exitPlans;
  return {
    walkPaths: allPlans.map((plan) => plan.walkPath),
    pins: exit ? [{ at: exit.meetingPoint.position, name: exit.meetingPoint.name }] : [],
    showsExitCrowd: true,
    cameraStops: [
      exit ? [exit.exitPosition, exit.meetingPoint.position] : [],
      [
        ...stadiumOutline(data),
        ...allPlans.flatMap((plan) => [plan.exitPosition, ...plan.walkPath]),
      ],
    ],
  };
}

/** For each station id in stations.json that shows the campus, what it draws and visits. */
const layersByStationId: Record<
  string,
  (data: JourneyData, plan: YourPlan, visitor: Visitor) => Partial<StationLayers>
> = {
  parking: (_data, { lot, bus }) => ({
    cameraStops: [
      lot?.polygon ?? [],
      [...(lot?.polygon ?? []), ...(bus ? [bus.pickup.position] : [])],
    ],
  }),
  buses: (_data, { bus }) => ({
    cameraStops: bus
      ? [
          [bus.pickup.position],
          ...pathPieces(bus.line.path, metersPerRoutePiece),
          [bus.dropOff.position],
        ]
      : [],
  }),
  gate: gateLayers,
  after: afterLayers,
};

export function getCampusView(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  stationId: string,
): CampusView {
  const plan = findYourPlan(data, profile, graduate);
  const layers = layersByStationId[stationId]?.(data, plan, { profile, graduate }) ?? {};
  const cameraStops = (layers.cameraStops ?? []).filter((group) => group.length > 0);
  return {
    yourLotId: plan.lot?.id ?? null,
    yourLineId: plan.bus?.line.id ?? null,
    walkPaths: (layers.walkPaths ?? []).filter((path) => path.length >= 2),
    pins: layers.pins ?? [],
    showsExitCrowd: layers.showsExitCrowd ?? false,
    walkRoute: layers.walkRoute ?? [],
    cameraStops: cameraStops.length > 0 ? cameraStops : [stadiumOutline(data)],
    mapFocus: cameraStops.length > 0 ? cameraStops.flat() : stadiumOutline(data),
  };
}

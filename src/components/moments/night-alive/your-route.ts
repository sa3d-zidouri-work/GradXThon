// The graduate's own night as legs on one clock: park, walk to the bus, ride, gather at
// their building, walk to the gate and their seat, sit through the program, march over the
// stage with their college (the procession timeline, to the second) and walk out to meet
// their family. Every place comes from their plan (stream 7), their seat and their place in
// the line (engine); the gold route in the 3D world is all the legs joined.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive" (features 10,
// 14, 18 to 24, 49). Owner: stream 4 (moments, sharing and offline).
import type { GroundPoint } from "@/contracts/data-files";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { findYourPlan } from "@/components/exit/your-plan";
import { pathBetween } from "@/components/moments/night-film/night-path";
import { getArrivalAdvice, getArrivalOptions, getCeremonyNight } from "@/engine";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { minute, nightRates } from "./night-rates";
import { makeTrack, middleOf, type PathTrack } from "./path-track";
import { splitAtMeeting } from "./exit-flow";
import { rideLeg, walkLeg, walkLegEndingAt } from "./trip";

export type YourActivity =
  | "parked"
  | "to-bus"
  | "riding"
  | "to-building"
  | "gathering"
  | "to-gate"
  | "to-seat"
  | "seated"
  | "marching"
  | "to-family"
  | "with-family";

export interface YourLeg {
  activity: YourActivity;
  startsAt: number;
  endsAt: number;
  /** Where the leg goes; a still leg has one point. */
  track: PathTrack;
  /** Meters along the whole gold route where this leg starts. */
  routeFrom: number;
}

export interface YourRoute {
  legs: YourLeg[];
  /** The whole gold route, every leg joined. */
  route: GroundPoint[];
  routeLength: number;
  /** Your place in the procession plan's walkers, for the march leg. */
  walkerIndex: number;
  place: {
    lot: string | null;
    line: string | null;
    building: string | null;
    meeting: string | null;
  };
  seat: { row: number; number: number } | null;
  positionInLine: number;
}

/** Park at the start of the quietest arrival slot; be at the gate by its end (engine). */
function arrivalWindow(data: JourneyData, profile: Profile): [number, number] {
  const night = getCeremonyNight(data);
  const advice = getArrivalAdvice(data, profile);
  if (!advice) return [night.gatesOpenAt, night.lastArrivalsAt];
  const options = getArrivalOptions(data);
  const index = options.findIndex((option) => option.arriveBy === advice.arriveBy);
  return [index > 0 ? options[index - 1].arriveBy : night.gatesOpenAt, advice.arriveBy];
}

export function buildYourRoute(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  procession: ProcessionPlan,
): YourRoute | null {
  const plan = findYourPlan(data, profile, graduate);
  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const yourPlace = procession.yourPlace;
  const walkerIndex = procession.walkers.findIndex((each) => each.position === yourPlace?.position);
  if (!seat || !yourPlace || walkerIndex < 0) return null;
  const walker = procession.walkers[walkerIndex];
  // The march starts from the walker's own chair: the seat the procession timeline uses.
  const seatPoint: GroundPoint = walker.seat;
  const [parkAt, gateBy] = arrivalWindow(data, profile);
  const legs: Omit<YourLeg, "routeFrom">[] = [];
  const add = (activity: YourActivity, points: GroundPoint[], startsAt: number, endsAt: number) =>
    legs.push({ activity, startsAt, endsAt, track: makeTrack(points) });

  const gatherAt = plan.arrival?.walkPath[0] ?? null;
  const toGate = plan.arrival ? walkLegEndingAt(plan.arrival.walkPath, gateBy) : null;
  const lotPoint = plan.lot ? middleOf(plan.lot.polygon) : null;
  if (lotPoint) add("parked", [lotPoint], parkAt - nightRates.parkMinutes * minute, parkAt);
  let clock = parkAt;
  if (lotPoint && plan.bus) {
    const walk = walkLeg([lotPoint, plan.bus.pickup.position], clock);
    add("to-bus", walk.track.points, walk.startsAt, walk.endsAt);
    const ridePath = pathBetween(
      plan.bus.line.path,
      plan.bus.pickup.position,
      plan.bus.dropOff.position,
    );
    const ride = rideLeg(ridePath, walk.endsAt + nightRates.busWaitMinutes * minute);
    add("riding", ridePath, ride.startsAt, ride.endsAt);
    clock = ride.endsAt;
    if (gatherAt) {
      const walkToBuilding = walkLeg([plan.bus.dropOff.position, gatherAt], clock);
      add(
        "to-building",
        walkToBuilding.track.points,
        walkToBuilding.startsAt,
        walkToBuilding.endsAt,
      );
      clock = walkToBuilding.endsAt;
    }
  }
  if (toGate && gatherAt) {
    add("gathering", [gatherAt], clock, Math.max(clock, toGate.startsAt));
    add("to-gate", toGate.track.points, Math.max(clock, toGate.startsAt), Math.max(clock, gateBy));
    clock = Math.max(clock, gateBy);
  }
  const gatePoint = toGate?.track.points.at(-1) ?? seatPoint;
  const toSeat = walkLeg([gatePoint, seatPoint], clock);
  add("to-seat", toSeat.track.points, toSeat.startsAt, toSeat.endsAt);
  const leavesSeatAt = procession.timeline.leavesSeatAt(walker);
  add("seated", [seatPoint], toSeat.endsAt, leavesSeatAt);
  const marchPath = [...walker.wayToLine.points, ...data.procession.route.slice(1)];
  const outAt = procession.timeline.throughExitGateAt(walker);
  add("marching", marchPath, leavesSeatAt, outAt);
  if (plan.exit) {
    const exitRoute = splitAtMeeting(plan.exit);
    const toFamily = walkLeg(exitRoute.toMeeting, outAt);
    add("to-family", exitRoute.toMeeting, toFamily.startsAt, toFamily.endsAt);
    add("with-family", [exitRoute.meeting], toFamily.endsAt, Infinity);
  }

  let routeFrom = 0;
  const joined = legs.map((leg) => {
    const withStart = { ...leg, routeFrom };
    routeFrom += leg.track.length;
    return withStart;
  });
  const building = data.campus.buildings.find(
    (each) => each.id === plan.arrival?.gatheringBuildingId,
  );
  return {
    legs: joined,
    route: joined.flatMap((leg) => leg.track.points),
    routeLength: routeFrom,
    walkerIndex,
    place: {
      lot: plan.lot?.name ?? null,
      line: plan.bus?.line.name ?? null,
      building: building?.name ?? null,
      meeting: plan.exit?.meetingPoint.name ?? null,
    },
    seat: graduate ? { row: seat.row, number: seat.number } : null,
    positionInLine: yourPlace.position + 1,
  };
}

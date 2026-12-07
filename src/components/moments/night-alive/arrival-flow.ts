// How everyone arrives on ceremony night. Families follow the crowd curve: they park in a
// lot their bus line serves, walk to its stop, ride to the stadium point and walk to the
// nearest stadium gate. Graduates gather at their building (campus.json arrival plans),
// walk to their gate and take their own seats, so the chairs fill as they arrive.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive" (features 18,
// 20, 21, 24, 49). Owner: stream 4 (moments, sharing and offline).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { pathBetween } from "@/components/moments/night-film/night-path";
import { getProcessionLineUp } from "@/engine";
import { seatGroundPoint } from "@/three/procession/seat-position";
import type { ArrivalCurve } from "./arrival-curve";
import { minute, nightRates } from "./night-rates";
import { evenScatter, middleOf } from "./path-track";
import { type StadiumRing, walkAround } from "./stadium-ring";
import { rideLegEndingAt, type Trip, walkLeg, walkLegEndingAt } from "./trip";

type BusLine = JourneyData["busLines"]["lines"][number];

/** Lanes spread a stream of groups over a path this many meters wide. */
const streamWidth = 6;
const laneOf = (index: number) => (evenScatter(index * 3 + 1) - 0.5) * streamWidth;

/** How many visitors a line carries, by the capacity of the lots its stops serve. */
function lineWeights(data: JourneyData): { line: BusLine; weight: number }[] {
  const perLot = new Map<string, number>();
  for (const category of data.parking.categories) {
    if (category.capacity === null) continue;
    for (const lotId of category.fillOrder) {
      perLot.set(lotId, category.capacity / category.fillOrder.length);
    }
  }
  const known = [...perLot.values()];
  const typicalLot = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
  return data.busLines.lines
    .map((line) => ({
      line,
      weight: line.stops
        .flatMap((stop) => stop.lotIds)
        .reduce((sum, lotId) => sum + (perLot.get(lotId) ?? typicalLot), 0),
    }))
    .filter(({ line, weight }) => weight > 0 && line.stops.length >= 2);
}

function pickLine(weights: { line: BusLine; weight: number }[], roll: number): BusLine {
  const total = weights.reduce((sum, each) => sum + each.weight, 0);
  let left = roll * total;
  return (weights.find((each) => (left -= each.weight) < 0) ?? weights[weights.length - 1]).line;
}

function nearestGate(data: JourneyData, point: GroundPoint) {
  const distance = (gate: { position: GroundPoint }) =>
    Math.hypot(gate.position[0] - point[0], gate.position[1] - point[1]);
  return data.seating.gates.reduce((best, gate) => (distance(gate) < distance(best) ? gate : best));
}

/** Families and guests: one trip per group of `peoplePerDot` visitors. */
export function guestArrivals(
  data: JourneyData,
  curve: ArrivalCurve,
  ring: StadiumRing,
  peoplePerDot: number,
): Trip[] {
  const weights = lineWeights(data);
  if (weights.length === 0 || data.seating.gates.length === 0) return [];
  const lotCenter = (lotId: string) => {
    const lot = data.parking.lots.find((candidate) => candidate.id === lotId);
    return lot && lot.polygon.length >= 3 ? middleOf(lot.polygon) : null;
  };
  const count = Math.max(1, Math.round(data.crowd.visitors / peoplePerDot));
  return Array.from({ length: count }, (_, index): Trip => {
    const reachStadiumAt = curve.momentFor((index + 0.5) / count);
    const line = pickLine(weights, evenScatter(index));
    const dropOff = line.stops[line.stops.length - 1];
    const pickups = line.stops.slice(0, -1);
    const pickup = pickups[index % pickups.length];
    const lot = pickup.lotIds.length
      ? lotCenter(pickup.lotIds[index % pickup.lotIds.length])
      : null;
    const ride = rideLegEndingAt(
      pathBetween(line.path, pickup.position, dropOff.position),
      reachStadiumAt,
    );
    const toStop = walkLegEndingAt(
      [lot ?? pickup.position, pickup.position],
      ride.startsAt - nightRates.busWaitMinutes * minute,
    );
    const gate = nearestGate(data, dropOff.position);
    const toGate = walkLeg(walkAround(ring, dropOff.position, gate.position), reachStadiumAt);
    return {
      collegeCode: null,
      gateId: gate.id,
      legs: [toStop, ride, toGate],
      goneAt: toGate.endsAt,
      lane: laneOf(index),
    };
  });
}

export interface GraduateArrivals {
  trips: Trip[];
  /** When each place in the line (by its position) sits down in its chair. */
  seatedAt: Map<number, number>;
}

/**
 * Graduates: the whole class in groups of `peoplePerDot`, scattered over the line so the
 * chairs fill here and there. Each group gathers at its building, walks to its gate and is
 * seated before the ceremony starts.
 */
export function graduateArrivals(
  data: JourneyData,
  curve: ArrivalCurve,
  peoplePerDot: number,
): GraduateArrivals {
  const blocks = new Map(data.seating.blocks.map((block) => [block.id, block]));
  const places = getProcessionLineUp(data)
    .filter((place) => blocks.has(place.blockId))
    .sort((a, b) => evenScatter(a.position) - evenScatter(b.position));
  const groups = Math.max(1, Math.ceil(places.length / peoplePerDot));
  const seatedAt = new Map<number, number>();
  const trips: Trip[] = [];
  for (let group = 0; group < groups; group++) {
    const members = places.slice(group * peoplePerDot, (group + 1) * peoplePerDot);
    if (members.length === 0) break;
    const block = blocks.get(members[0].blockId)!;
    const gender = block.group === "women" ? "female" : "male";
    const plan = data.campus.arrivalPlans.find((each) => each.gender === gender);
    const gate = data.seating.gates.find((each) => each.id === plan?.gateId);
    const walkPath = plan?.walkPath ?? (gate ? [gate.position] : []);
    if (walkPath.length === 0) continue;
    const seat = seatGroundPoint(block, members[0].row, members[0].number);
    const latestStart =
      data.meta.ceremonyStartsAt - nightRates.graduatesSeatedMinutesBefore * minute;
    const toGate = walkLeg(
      walkPath,
      Math.min(curve.momentFor((group + 0.5) / groups), latestStart),
    );
    const toSeat = walkLeg([walkPath[walkPath.length - 1], seat], toGate.endsAt);
    for (const member of members) seatedAt.set(member.position, toSeat.endsAt);
    trips.push({
      collegeCode: members[0].collegeCode,
      gateId: gate?.id ?? null,
      legs: [toGate, toSeat],
      goneAt: toSeat.endsAt,
      lane: laneOf(group) * 0.5,
    });
  }
  return { trips, seatedAt };
}

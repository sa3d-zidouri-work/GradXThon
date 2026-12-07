// How everyone leaves. Graduates walk out of the exit gate in line order, at the moment the
// procession timeline says each group passes it, then follow their exit plan (campus.json)
// to the meeting plaza. Their families come down from the stands through the gate they came
// in by and meet them there. After the photo stop everyone walks on to the bus stop and
// queues; the buses clear each stop in the organizers' transfer time (crowd.json), as in the
// exit simulation (stream 7). Plain TypeScript, no React and no 3D code.
// Part of "the whole night, alive" (features 22, 23). Owner: stream 4 (moments).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { getProcessionLineUp } from "@/engine";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import { minute, nightRates } from "./night-rates";
import { evenScatter } from "./path-track";
import { type StadiumRing, walkAround } from "./stadium-ring";
import { type Trip, walkLeg } from "./trip";

type ExitPlan = JourneyData["campus"]["exitPlans"][number];

export interface ExitRoute {
  toMeeting: GroundPoint[];
  onward: GroundPoint[];
  meeting: GroundPoint;
  stopId: string;
}

/** The exit plan split at its meeting point: the walk there, and on to the bus stop. */
export function splitAtMeeting(plan: ExitPlan): ExitRoute {
  const meeting = plan.meetingPoint.position;
  const gaps = plan.walkPath.map((point) =>
    Math.hypot(point[0] - meeting[0], point[1] - meeting[1]),
  );
  const at = gaps.indexOf(Math.min(...gaps));
  const path = plan.walkPath.length >= 2 ? plan.walkPath : [plan.exitPosition, meeting];
  return {
    toMeeting: [...path.slice(0, Math.max(at, 0) + 1), meeting],
    onward: [meeting, ...path.slice(Math.max(at, 0) + 1)],
    meeting,
    stopId: plan.busStopId,
  };
}

/** Each procession group takes the exit its graduates' records name. */
function routeByGroup(data: JourneyData): Map<string, ExitRoute> {
  const routes = new Map<string, ExitRoute>();
  for (const group of data.procession.groups) {
    const member = data.graduates.find((graduate) => graduate.marchGroup === group.name);
    const plan = data.campus.exitPlans.find((each) => each.exitName === member?.stadiumExit);
    if (plan) routes.set(group.id, splitAtMeeting(plan));
  }
  return routes;
}

const photoMs = nightRates.photoMinutes * minute;

/** First come, first served: each stop's queue boards evenly over the transfer time. */
function boardBuses(
  trips: { trip: Trip; stopId: string; reachStopAt: number }[],
  transferMs: number,
) {
  const queues = new Map<string, typeof trips>();
  for (const entry of trips) queues.set(entry.stopId, [...(queues.get(entry.stopId) ?? []), entry]);
  for (const queue of queues.values()) {
    const msPerGroup = transferMs / queue.length;
    let busFreeAt = -Infinity;
    for (const entry of queue.sort((a, b) => a.reachStopAt - b.reachStopAt)) {
      entry.trip.goneAt = Math.max(entry.reachStopAt, busFreeAt);
      busFreeAt = entry.trip.goneAt + msPerGroup;
    }
  }
}

/**
 * The exit: graduates in groups of `peoplePerDot` from the procession plan, and one family
 * trip for every guest arrival, which says the gate each family leaves by.
 */
export function exitFlow(
  data: JourneyData,
  plan: ProcessionPlan,
  guestArrivals: Trip[],
  ring: StadiumRing,
  peoplePerDot: number,
): Trip[] {
  const routes = routeByGroup(data);
  const lineUp = getProcessionLineUp(data);
  const gates = new Map(data.seating.gates.map((gate) => [gate.id, gate.position]));
  const waiting: { trip: Trip; stopId: string; reachStopAt: number }[] = [];
  const graduateGroups: { route: ExitRoute; outAt: number; meetAt: number }[] = [];

  for (let first = 0; first < plan.walkers.length; first += peoplePerDot) {
    const members = plan.walkers.slice(first, first + peoplePerDot);
    const middle = members[Math.floor(members.length / 2)];
    const place = lineUp[middle.position];
    const route = place && routes.get(place.groupId);
    if (!route) continue;
    const toMeeting = walkLeg(route.toMeeting, plan.timeline.throughExitGateAt(middle));
    const onward = walkLeg(route.onward, toMeeting.endsAt + photoMs);
    const trip: Trip = {
      collegeCode: place.collegeCode,
      gateId: null,
      legs: [toMeeting, onward],
      goneAt: onward.endsAt,
      lane: (evenScatter(first) - 0.5) * 5,
    };
    graduateGroups.push({ route, outAt: toMeeting.startsAt, meetAt: toMeeting.endsAt });
    waiting.push({ trip, stopId: route.stopId, reachStopAt: onward.endsAt });
  }
  if (graduateGroups.length === 0) return [];

  guestArrivals.forEach((arrival, index) => {
    const share = Math.floor((index * graduateGroups.length) / guestArrivals.length);
    const graduates = graduateGroups[share];
    const gate = arrival.gateId === null ? null : gates.get(arrival.gateId);
    if (!gate) return;
    const { route, outAt, meetAt } = graduates;
    const leavesAt = outAt - nightRates.guestsLeaveEarlyMinutes * minute;
    const toMeeting = walkLeg(walkAround(ring, gate, route.meeting), leavesAt);
    const onward = walkLeg(route.onward, Math.max(toMeeting.endsAt, meetAt) + photoMs);
    const trip: Trip = {
      collegeCode: null,
      gateId: arrival.gateId,
      legs: [toMeeting, onward],
      goneAt: onward.endsAt,
      lane: arrival.lane,
    };
    waiting.push({ trip, stopId: route.stopId, reachStopAt: onward.endsAt });
  });

  boardBuses(waiting, data.crowd.exit.transferMinutes * minute);
  return waiting.map(({ trip }) => trip);
}

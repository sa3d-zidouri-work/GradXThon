// "The whole night, alive": one simulation of ceremony night, built once from the data and
// the engine, that says what is where at any moment: how full each lot is, where every bus
// and every group of people is, how full the stands are, who is seated, who marches, who is
// out at the meeting plazas, and where the graduate is on their own gold route.
// Plain TypeScript, no React and no 3D code, so it is unit tested; the 3D world only draws
// it. Built on features 10, 14, 18 to 24, 42 and 49. Owner: stream 4 (moments).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { LivePhase } from "@/contracts/engine";
import { getProcessionPlan, type ProcessionPlan } from "@/three/procession/procession-plan";
import { type ArrivalCurve, buildArrivalCurve } from "./arrival-curve";
import { graduateArrivals, guestArrivals } from "./arrival-flow";
import { type BusService, buildBusService } from "./bus-service";
import { exitFlow } from "./exit-flow";
import { createLotOccupancy, type LotOccupancy } from "./lot-occupancy";
import { minute, nightRates } from "./night-rates";
import { buildNightWindow, type NightWindow, phaseAt } from "./night-window";
import { type StadiumRing, stadiumRing } from "./stadium-ring";
import { type Trip, tripStartsAt } from "./trip";
import { buildYourRoute, type YourRoute } from "./your-route";

export interface NightAlive {
  window: NightWindow;
  curve: ArrivalCurve;
  /** The walkway around the stadium, which also gives its size. */
  ring: StadiumRing;
  /** Families arriving: lot, bus, stadium point, gate. */
  guests: Trip[];
  /** Graduates arriving: gathering building, gate, chair. */
  graduates: Trip[];
  /** Everyone leaving: exit gate or stand gate, meeting plaza, bus stop. */
  exits: Trip[];
  /** When each place in the line (by position) sits down. */
  seatedAt: Map<number, number>;
  buses: BusService;
  lots: LotOccupancy;
  procession: ProcessionPlan;
  you: YourRoute | null;
  peoplePerDot: number;
  /** Sorted moments, for counting quickly. */
  moments: {
    guestsIn: number[];
    guestsOut: number[];
    home: number[];
    seated: number[];
    leaveSeat: number[];
    outOfGate: number[];
  };
}

const sorted = (values: number[]) => [...values].sort((a, b) => a - b);

/** How many of the sorted moments are at or before `moment`. */
export function countBy(moments: number[], moment: number): number {
  let [low, high] = [0, moments.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (moments[middle] <= moment) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function buildNightAlive(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  peoplePerDot: number,
): NightAlive {
  const curve = buildArrivalCurve(data);
  const ring = stadiumRing(data);
  const procession = getProcessionPlan(data, profile, graduate);
  const guests = guestArrivals(data, curve, ring, peoplePerDot);
  const arrivals = graduateArrivals(data, curve, peoplePerDot);
  const exits = exitFlow(data, procession, guests, ring, peoplePerDot);
  const familyExits = exits.filter((trip) => trip.collegeCode === null);
  const homeboundMs = nightRates.homeboundMinutes * minute;
  const home = sorted(familyExits.map((trip) => trip.goneAt + homeboundMs));
  const lastBoarding = Math.max(...exits.map((trip) => trip.goneAt));

  const rides = guests.map((trip) => trip.legs.find((leg) => !leg.shown)).filter((leg) => !!leg);
  const buses = buildBusService(data, [
    {
      from: Math.min(...rides.map((ride) => ride.startsAt)),
      to: Math.max(...rides.map((ride) => ride.endsAt)),
      towardStadium: true,
    },
    {
      from: Math.min(...exits.map((trip) => trip.goneAt)),
      to: lastBoarding + homeboundMs,
      towardStadium: false,
    },
  ]);
  const homeShare = (moment: number) => (home.length ? countBy(home, moment) / home.length : 0);
  const you = buildYourRoute(data, profile, graduate, procession);
  const yourWalker = you ? procession.walkers[you.walkerIndex] : null;
  const yourMomentAt = yourWalker ? procession.crossingAt(yourWalker.position) : null;

  return {
    window: buildNightWindow(data, yourMomentAt, lastBoarding),
    curve,
    ring,
    guests,
    graduates: arrivals.trips,
    exits,
    seatedAt: arrivals.seatedAt,
    buses,
    lots: createLotOccupancy(data, curve, homeShare),
    procession,
    you,
    peoplePerDot,
    moments: {
      guestsIn: sorted(guests.map((trip) => trip.goneAt)),
      guestsOut: sorted(familyExits.map(tripStartsAt)),
      home,
      seated: sorted([...arrivals.seatedAt.values()]),
      leaveSeat: sorted(procession.walkers.map((each) => procession.timeline.leavesSeatAt(each))),
      outOfGate: sorted(
        procession.walkers.map((each) => procession.timeline.throughExitGateAt(each)),
      ),
    },
  };
}

export interface NightCounts {
  phase: LivePhase;
  carsParked: number;
  /** Share of the families and guests in the stands (0 to 1). */
  standsShare: number;
  graduatesSeated: number;
  graduatesMarching: number;
  /** Share of the families who have driven home. */
  homeShare: number;
}

export function countNight(night: NightAlive, data: JourneyData, moment: number): NightCounts {
  const { moments } = night;
  const guests = Math.max(night.guests.length, 1);
  const inStands = countBy(moments.guestsIn, moment) - countBy(moments.guestsOut, moment);
  const leftSeats = countBy(moments.leaveSeat, moment);
  return {
    phase: phaseAt(data, moment),
    carsParked: night.lots.carsAt(moment),
    standsShare: Math.max(inStands, 0) / guests,
    graduatesSeated: Math.max(countBy(moments.seated, moment) - leftSeats, 0),
    graduatesMarching: leftSeats - countBy(moments.outOfGate, moment),
    homeShare: moments.home.length ? countBy(moments.home, moment) / moments.home.length : 0,
  };
}

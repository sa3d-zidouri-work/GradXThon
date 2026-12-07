// Tests for "the whole night, alive": the simulation agrees with the engine and the other
// streams' estimates (crowd curve, lot fill, procession timeline), keeps people out of the
// stadium walls, fills and empties the lots, stands and chairs in the right order, and
// gives every graduate a gold route that crosses the stage at their engine moment.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { arrivedShare } from "@/components/exit/lot-fill";
import { buildArrivalCurve } from "@/components/moments/night-alive/arrival-curve";
import { placeBus } from "@/components/moments/night-alive/bus-service";
import { buildNightAlive, countNight } from "@/components/moments/night-alive/night-alive-sim";
import { minute } from "@/components/moments/night-alive/night-rates";
import { newSpot } from "@/components/moments/night-alive/path-track";
import { stadiumRing, walkAround } from "@/components/moments/night-alive/stadium-ring";
import { placeTrip } from "@/components/moments/night-alive/trip";
import { newYourSpot, placeYou } from "@/components/moments/night-alive/your-spot";
import { getJourneyData } from "@/data";
import { getCeremonyNight, getYourMoment, profileFromGraduate } from "@/engine";

const data = getJourneyData();
const graduate = data.graduates[0];
const night = buildNightAlive(data, profileFromGraduate(graduate), graduate, 32);
const ceremony = getCeremonyNight(data);

describe("arrival curve", () => {
  const curve = buildArrivalCurve(data);
  it("agrees with the lot fill estimate and inverts itself", () => {
    for (let moment = ceremony.gatesOpenAt; moment <= ceremony.startsAt; moment += 17 * minute) {
      expect(curve.shareBy(moment)).toBeCloseTo(arrivedShare(data, moment), 6);
    }
    for (const share of [0.05, 0.3, 0.5, 0.9]) {
      expect(curve.shareBy(curve.momentFor(share))).toBeCloseTo(share, 6);
    }
  });
});

describe("the night's clock", () => {
  it("runs from before the gates open to after the last bus, marks in order", () => {
    const { from, to, marks } = night.window;
    expect(from).toBeLessThan(ceremony.gatesOpenAt);
    expect(to).toBeGreaterThan(ceremony.transferEndsAt);
    expect(marks.map((mark) => mark.at)).toEqual([...marks.map((mark) => mark.at)].sort());
    const yours = marks.find((mark) => mark.id === "your-moment");
    expect(yours?.at).toBe(getYourMoment(data, graduate)?.startsAt);
  });
});

describe("lots, stands and chairs", () => {
  const fullAt = (moment: number) => [...night.lots.fillsAt(moment).values()];
  it("fills the lots with the crowd and empties them after the exit", () => {
    expect(fullAt(night.window.from).every((share) => share === 0)).toBe(true);
    const atStart = fullAt(ceremony.startsAt);
    expect(atStart.every((share) => share >= 0 && share <= 1)).toBe(true);
    expect(Math.max(...atStart)).toBeGreaterThan(0.5);
    expect(night.lots.carsAt(night.window.to)).toBeLessThan(
      night.lots.carsAt(ceremony.startsAt) * 0.05,
    );
  });

  it("fills the stands before the start and seats every graduate in time", () => {
    const before = countNight(night, data, night.window.from);
    const atStart = countNight(night, data, ceremony.startsAt);
    expect(before.standsShare).toBe(0);
    expect(atStart.standsShare).toBeGreaterThan(0.9);
    expect(atStart.graduatesSeated).toBe(night.procession.walkers.length);
    expect(countNight(night, data, night.window.to).standsShare).toBe(0);
  });

  it("marches the line during the procession only", () => {
    const middle = (ceremony.processionStartsAt + ceremony.processionEndsAt) / 2;
    expect(countNight(night, data, ceremony.startsAt).graduatesMarching).toBe(0);
    expect(countNight(night, data, middle).graduatesMarching).toBeGreaterThan(10);
    expect(countNight(night, data, night.window.to).graduatesMarching).toBe(0);
  });
});

describe("people and buses", () => {
  const spot = newSpot();
  it("walks people around the stadium, never through it", () => {
    const ring = stadiumRing(data);
    const [north, south] = [
      data.seating.gates[0].position,
      data.campus.exitPlans[0].meetingPoint.position,
    ];
    const walk = walkAround(ring, north, south);
    expect(walk.length).toBeGreaterThan(2);
    for (const [x, z] of walk.slice(1, -1)) {
      expect(
        ((x - ring.center[0]) / ring.radiusX) ** 2 + ((z - ring.center[1]) / ring.radiusZ) ** 2,
      ).toBeCloseTo(1, 6);
    }
  });

  it("brings every family through a real gate, and takes everyone home by the last bus", () => {
    const gateIds = new Set(data.seating.gates.map((gate) => gate.id));
    expect(night.guests.every((trip) => trip.gateId !== null && gateIds.has(trip.gateId))).toBe(
      true,
    );
    const lastBus = night.window.marks.find((mark) => mark.id === "last-bus")!.at;
    expect(night.exits.every((trip) => trip.goneAt <= lastBus)).toBe(true);
    const shownAt = (moment: number) =>
      night.exits.filter((trip) => placeTrip(trip, moment, spot)).length;
    expect(shownAt(ceremony.startsAt)).toBe(0);
    expect(shownAt(ceremony.processionEndsAt)).toBeGreaterThan(0);
  });

  it("runs the fleet while people arrive and leave, and parks it during the program", () => {
    expect(night.buses.runs.length).toBeGreaterThanOrEqual(
      data.crowd.exit.vehicles - data.busLines.lines.length,
    );
    const state = { moving: false, loaded: false };
    const movingAt = (moment: number) =>
      night.buses.runs.filter(
        (run) => (placeBus(night.buses, run, moment, spot, state), state.moving),
      ).length;
    expect(movingAt(ceremony.startsAt + 20 * minute)).toBe(0);
    expect(movingAt(night.curve.momentFor(0.5))).toBeGreaterThan(night.buses.runs.length / 3);
  });
});

describe("your gold route", () => {
  it("gives every graduate a route whose legs follow the clock", () => {
    for (const each of data.graduates) {
      const yours = buildNightAlive(data, profileFromGraduate(each), each, 64).you;
      expect(yours).not.toBeNull();
      yours!.legs.forEach((leg, index) => {
        expect(leg.endsAt).toBeGreaterThanOrEqual(leg.startsAt);
        if (index > 0) expect(leg.startsAt).toBeGreaterThanOrEqual(yours!.legs[index - 1].startsAt);
      });
      expect(yours!.routeLength).toBeGreaterThan(300);
    }
  });

  it("puts you on the stage at your moment and with your family at the end", () => {
    const you = night.you!;
    const spot = newYourSpot();
    const moment = getYourMoment(data, graduate)!.startsAt;
    placeYou(you, night.procession, moment, spot);
    expect(spot.activity).toBe("on-stage");
    expect(
      Math.hypot(
        spot.x - data.procession.stageCrossing[0],
        spot.z - data.procession.stageCrossing[1],
      ),
    ).toBeLessThan(2);
    placeYou(you, night.procession, night.window.to, spot);
    expect(spot.activity).toBe("with-family");
    expect(spot.routeWalked).toBeCloseTo(you.routeLength, 3);
  });
});

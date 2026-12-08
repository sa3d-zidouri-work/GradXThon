// The graduate's ceremony night as a short film script: one shot per place they pass (their
// lot, their bus, the walk to the gate, their seat, the march across the stage, the way out
// to their family), each with the path they walk or ride, its moment on the night's clock and
// a line naming their own places. Everything comes from the data and the engine, so each of
// the 151 graduates gets a different film, in the language of the words it is given (Arabic
// by default). Plain TypeScript, unit tested.
// Part of "your night in a minute" (features 10, 14, 18 to 24 and 49). Owner: stream 4.
import type { GroundPoint } from "@/contracts/data-files";
import type { EpochMs, Graduate, JourneyData, Profile } from "@/contracts/domain";
import { findYourPlan, type YourPlan } from "@/components/exit/your-plan";
import {
  getArrivalAdvice,
  getArrivalOptions,
  getCeremonyNight,
  getCollegeMoment,
  getExitGateAt,
  getYourMoment,
} from "@/engine";
import { centerOf } from "@/three/campus/ground-points";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { nightFilmWords, type NightFilmWords } from "./night-film-text";
import { pathBetween, pathLength, tidyPath } from "./night-path";

export interface NightShot {
  /** The station the shot belongs to: the blueprint lights up what that station is about. */
  stationId: string;
  title: string;
  line: string;
  /** Where the graduate walks or rides during the shot, in ground meters. */
  path: GroundPoint[];
  /** The moment on the ceremony-night clock when the shot plays. */
  clock: EpochMs;
  rides: boolean;
}

export interface NightScript {
  shots: NightShot[];
  walkedMeters: number;
  rodeMeters: number;
}

function stationTitle(data: JourneyData, stationId: string): string {
  return data.stations.find((station) => station.id === stationId)?.title ?? "";
}

/** The quietest arrival slot: when it starts (park) and when it ends (be at the gate). */
function arrivalWindow(data: JourneyData, profile: Profile): [EpochMs, EpochMs] {
  const night = getCeremonyNight(data);
  const advice = getArrivalAdvice(data, profile);
  if (!advice) return [night.gatesOpenAt, night.lastArrivalsAt];
  const options = getArrivalOptions(data);
  const index = options.findIndex((option) => option.arriveBy === advice.arriveBy);
  return [index > 0 ? options[index - 1].arriveBy : night.gatesOpenAt, advice.arriveBy];
}

/** The graduate's place in the march: their own when known, else their college's first. */
function placeInLine(data: JourneyData, profile: Profile, graduate: Graduate | null) {
  return getYourMoment(data, graduate) ?? getCollegeMoment(data, profile);
}

function arrivalShots(
  data: JourneyData,
  plan: YourPlan,
  [parkAt, gateBy]: EpochMs[],
  text: NightFilmWords,
) {
  const { lot, bus, arrival } = plan;
  const title = (stationId: string) => stationTitle(data, stationId);
  const shots: NightShot[] = [];
  const walkStart = arrival?.walkPath[0] ?? null;
  if (lot) {
    const next = bus?.pickup.position ?? walkStart;
    shots.push({
      stationId: "parking",
      title: title("parking"),
      line: text.park(lot.name, bus?.pickup.name ?? null),
      path: [centerOf(lot.polygon), ...(next ? [next] : [])],
      clock: parkAt,
      rides: false,
    });
  }
  if (bus) {
    shots.push({
      stationId: "buses",
      title: title("buses"),
      line: text.ride(bus.line.name, bus.pickup.name, bus.dropOff.name),
      path: pathBetween(bus.line.path, bus.pickup.position, bus.dropOff.position),
      clock: parkAt,
      rides: true,
    });
  }
  if (arrival) {
    const building = data.campus.buildings.find((each) => each.id === arrival.gatheringBuildingId);
    const gateName = data.meta.gates.find((gate) => gate.id === arrival.gateId)?.name ?? "";
    shots.push({
      stationId: "gate",
      title: title("gate"),
      line: text.gather(building?.name ?? null, gateName),
      path: [...(bus ? [bus.dropOff.position] : []), ...arrival.walkPath],
      clock: gateBy,
      rides: false,
    });
  }
  return shots;
}

export function buildNightScript(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  text: NightFilmWords = nightFilmWords("ar"),
): NightScript {
  const plan = findYourPlan(data, profile, graduate);
  const title = (stationId: string) => stationTitle(data, stationId);
  const shots = arrivalShots(data, plan, arrivalWindow(data, profile), text);
  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const place = placeInLine(data, profile, graduate);
  const { route, stageCrossing } = data.procession;
  const seatPoint: GroundPoint | null = seat ? [seat.x, seat.z] : null;
  const gatePoint = plan.arrival?.walkPath.at(-1) ?? null;

  if (seat && seatPoint) {
    const seatName = graduate ? text.seat(seat.row, seat.number) : text.collegeArea;
    shots.push({
      stationId: "seating",
      title: title("seating"),
      line: text.sit(seatName),
      path: [...(gatePoint ? [gatePoint] : []), seatPoint],
      clock: data.meta.ceremonyStartsAt,
      rides: false,
    });
  }
  if (place && route.length >= 2) {
    shots.push({
      stationId: "procession",
      title: title("procession"),
      line: text.cross(place.positionInLine + 1),
      path: [...(seatPoint ? [seatPoint] : []), ...pathBetween(route, route[0], stageCrossing)],
      clock: place.startsAt,
      rides: false,
    });
  }
  if (place && plan.exit) {
    const { exit } = plan;
    shots.push({
      stationId: "after",
      title: title("after"),
      line: text.leave(exit.exitName, exit.meetingPoint.name),
      path: [
        ...pathBetween(route, stageCrossing, route[route.length - 1]),
        ...exit.walkPath,
        exit.meetingPoint.position,
      ],
      clock: getExitGateAt(data, place.positionInLine),
      rides: false,
    });
  }

  const tidyShots = shots
    .map((shot) => ({ ...shot, path: tidyPath(shot.path) }))
    .filter((shot) => shot.path.length >= 2);
  const metersOf = (rides: boolean) =>
    tidyShots
      .filter((shot) => shot.rides === rides)
      .reduce((total, shot) => total + pathLength(shot.path), 0);
  return { shots: tidyShots, walkedMeters: metersOf(false), rodeMeters: metersOf(true) };
}

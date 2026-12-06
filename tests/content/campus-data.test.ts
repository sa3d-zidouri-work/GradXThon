// The campus, parking and bus data agree with each other and with the station texts: every lot
// has a shape and a category, every bus stop serves real lots, each graduate's lot and pickup
// point have a bus, and the arrival and exit walks join the right buildings, gates and stops.
// Features 16, 18 and 20 to 24 (data). Owner: stream 1 (data and content).
import { describe, expect, it } from "vitest";
import type { GroundPoint } from "@/contracts/data-files";
import { getJourneyData } from "@/data";

const NEAR_METERS = 3;

function distance([ax, az]: GroundPoint, [bx, bz]: GroundPoint): number {
  return Math.hypot(ax - bx, az - bz);
}

function distanceToSegment(point: GroundPoint, start: GroundPoint, end: GroundPoint): number {
  const [dx, dz] = [end[0] - start[0], end[1] - start[1]];
  const lengthSquared = dx * dx + dz * dz;
  const along = ((point[0] - start[0]) * dx + (point[1] - start[1]) * dz) / lengthSquared;
  const t = Math.min(1, Math.max(0, along));
  return distance(point, [start[0] + t * dx, start[1] + t * dz]);
}

function distanceToOutline(point: GroundPoint, outline: GroundPoint[]): number {
  return Math.min(
    ...outline.map((start, i) =>
      distanceToSegment(point, start, outline[(i + 1) % outline.length]),
    ),
  );
}

function isInside([x, z]: GroundPoint, polygon: GroundPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i];
    const [xj, zj] = polygon[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

describe("campus, parking and bus data", () => {
  const { parking, busLines, campus, seating, stations, meta } = getJourneyData();
  const lotIds = new Set(parking.lots.map((lot) => lot.id));
  const stops = busLines.lines.flatMap((line) => line.stops);
  const stopsServing = (lotId: string) => stops.filter((stop) => stop.lotIds.includes(lotId));
  const stationText = (stationId: string, gender: "male" | "female", key: string) =>
    String(stations.find((station) => station.id === stationId)?.detailsByGender[gender]?.[key]);
  const building = (id: string) => campus.buildings.find((candidate) => candidate.id === id);

  it("gives every lot a shape and the category whose fill order lists it", () => {
    expect(lotIds.size).toBe(parking.lots.length);
    for (const lot of parking.lots) {
      expect(lot.polygon.length).toBeGreaterThanOrEqual(3);
      const category = parking.categories.find((candidate) => candidate.id === lot.categoryId);
      expect(category?.fillOrder).toContain(lot.id);
    }
    for (const category of parking.categories) {
      for (const lotId of category.fillOrder) expect(lotIds).toContain(lotId);
    }
  });

  it("only stops buses at real lots, with unique stop ids", () => {
    expect(new Set(stops.map((stop) => stop.id)).size).toBe(stops.length);
    for (const stop of stops) for (const lotId of stop.lotIds) expect(lotIds).toContain(lotId);
  });

  it("runs a bus from every family lot", () => {
    const family = parking.categories.find((category) => category.id === "family");
    for (const lotId of family?.fillOrder ?? [])
      expect(stopsServing(lotId).length).toBeGreaterThan(0);
  });

  it.each(["male", "female"] as const)("finds the %s graduate's lot and bus stop", (gender) => {
    const lotId = parking.lots
      .map((lot) => lot.id)
      .find((id) =>
        new RegExp(`(^|\\s)${id}(\\s|$)`).test(stationText("parking", gender, "parking")),
      );
    expect(lotId).toBeDefined();
    const pickupStop = stops.find((stop) => stop.name === stationText("buses", gender, "pickup"));
    expect(pickupStop?.lotIds).toContain(lotId);
  });

  it("walks each gender from their gathering building to the gate the seating plan uses", () => {
    expect(campus.arrivalPlans.map((plan) => plan.gender).sort()).toEqual(["female", "male"]);
    for (const plan of campus.arrivalPlans) {
      const footprint = building(plan.gatheringBuildingId)?.footprint ?? [];
      expect(isInside(plan.walkPath[0], footprint)).toBe(true);
      const gate = seating.gates.find((candidate) => candidate.id === plan.gateId);
      expect(distance(plan.walkPath.at(-1)!, gate!.position)).toBeLessThan(NEAR_METERS);
    }
  });

  it("walks from each stadium exit past the meeting point to its bus stop", () => {
    const stadium = building("36")?.footprint ?? [];
    expect(campus.exitPlans.map((plan) => plan.exitName).sort()).toEqual([...meta.exits].sort());
    for (const plan of campus.exitPlans) {
      expect(distanceToOutline(plan.exitPosition, stadium)).toBeLessThan(NEAR_METERS);
      expect(plan.walkPath[0]).toEqual(plan.exitPosition);
      expect(plan.walkPath).toContainEqual(plan.meetingPoint.position);
      const stop = stops.find((candidate) => candidate.id === plan.busStopId);
      expect(plan.walkPath.at(-1)).toEqual(stop?.position);
    }
  });
});

// The living clock: the sun over the stadium on ceremony day, and the show and crowd levels
// around the ceremony, and light mode's daylight look. Feature 44. Owner: stream 5.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { zonedLocalToEpoch } from "@/lib/time-zone";
import { crowdLevel, daylightLook, livingLook, showLevel } from "@/three/world/living-clock";
import { directionInFrame, sunPosition } from "@/three/world/sun-position";

const data = getJourneyData();
const at = (local: string) => zonedLocalToEpoch(local, data.meta.timeZone);
const { latitude, longitude } = data.prayer.location;
const place = { latitude, longitude, frameBearingDeg: data.campus.frameBearingDeg };

describe("the sun over the stadium on ceremony day", () => {
  it("stands high around noon, in the south", () => {
    const sun = sunPosition(at("2027-04-15T11:50"), latitude, longitude);
    expect(sun.elevationDeg).toBeGreaterThan(65);
    expect(sun.bearingDeg).toBeGreaterThan(150);
    expect(sun.bearingDeg).toBeLessThan(210);
  });

  it("sets in the west a little after 6 PM and is well down by the 8 PM start", () => {
    const sunset = sunPosition(at("2027-04-15T18:00"), latitude, longitude);
    expect(sunset.elevationDeg).toBeGreaterThan(-3);
    expect(sunset.elevationDeg).toBeLessThan(5);
    expect(sunset.bearingDeg).toBeGreaterThan(270);
    expect(sunset.bearingDeg).toBeLessThan(300);
    expect(sunPosition(at("2027-04-15T20:00"), latitude, longitude).elevationDeg).toBeLessThan(-15);
  });

  it("turns compass bearings into the stadium frame (+x at the frame bearing)", () => {
    const [x, , z] = directionInFrame(place.frameBearingDeg, 0, place.frameBearingDeg);
    expect(x).toBeCloseTo(1, 9);
    expect(z).toBeCloseTo(0, 9);
    const north = directionInFrame(0, 0, place.frameBearingDeg);
    expect(north[2]).toBeLessThan(0);
  });
});

describe("show and crowd around the ceremony", () => {
  it("are off by day, fill from gate opening and are full during the show", () => {
    expect(crowdLevel(at("2027-04-15T12:00"), data.meta)).toBe(0);
    expect(crowdLevel(at("2027-04-15T18:30"), data.meta)).toBeCloseTo(0.5, 5);
    expect(crowdLevel(at("2027-04-15T21:00"), data.meta)).toBe(1);
    expect(showLevel(at("2027-04-15T12:00"), data.meta)).toBe(0);
    expect(showLevel(at("2027-04-15T21:00"), data.meta)).toBe(1);
  });

  it("dims the show to half at the rehearsal, with no crowd", () => {
    expect(showLevel(at("2027-04-14T21:00"), data.meta)).toBe(0.5);
    expect(crowdLevel(at("2027-04-14T21:00"), data.meta)).toBe(0);
  });

  it("makes ceremony night dark and noon bright", () => {
    expect(livingLook(at("2027-04-15T20:45"), data.meta, place).lighting.night).toBe(1);
    expect(livingLook(at("2027-04-15T12:00"), data.meta, place).lighting.night).toBe(0);
  });
});

describe("light mode's daylight look", () => {
  it("keeps the ceremony set up under the afternoon sun", () => {
    const ceremonyNight = at("2027-04-15T20:45");
    const look = daylightLook(ceremonyNight, data.meta, place);
    expect(look.lighting).toEqual({ night: 0, show: 1, crowd: 1 });
    expect(look.sky).toEqual(livingLook(at("2027-04-15T15:00"), data.meta, place).sky);
    expect(look.keyLight.intensity).toBeGreaterThan(1.5);
  });

  it("follows the time machine for the show and the stands", () => {
    const morning = at("2027-04-15T09:00");
    expect(daylightLook(morning, data.meta, place).lighting).toEqual({
      night: 0,
      show: 0,
      crowd: 0,
    });
  });
});

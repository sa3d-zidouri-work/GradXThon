// Tests for the night film in 3D: the camera is pulled in to stay inside the sky, a pixel
// covers span over the shorter side, each shot's path is lit as far as the graduate has
// walked, and the marker stands at the end of the walked route. Owner: stream 4 (moments).
import { describe, expect, it } from "vitest";
import {
  cameraWithin,
  litMeters,
  metersPerPixel,
  walkerAt,
} from "@/components/moments/night-film/night-film-3d";
import type { NightShot } from "@/components/moments/night-film/night-script";
import type { NightFrame } from "@/components/moments/night-film/night-timeline";

const camera = { x: 100, y: -50, span: 400, tilt: 30, spin: 10 };
const shot = (path: NightShot["path"]): NightShot => ({
  stationId: "gate",
  title: "",
  line: "",
  path,
  clock: 0,
  rides: false,
});
const shots = [
  shot([
    [0, 0],
    [100, 0],
  ]),
  shot([
    [100, 0],
    [100, 50],
  ]),
];
const frame = (shotIndex: number, walked: number): NightFrame => ({
  shotIndex,
  walked,
  camera,
  clock: 0,
});

describe("night film in 3D", () => {
  it("keeps a near camera as it is and pulls a far one in, keeping its center", () => {
    expect(cameraWithin(camera, 1.6, 45, 5000)).toMatchObject({ camera });
    const pulled = cameraWithin({ ...camera, span: 4000 }, 0.46, 45, 1900);
    expect(pulled.distance).toBe(1900);
    expect(pulled.camera).toMatchObject({ x: 100, y: -50, tilt: 30, spin: 10 });
    expect(pulled.camera.span).toBeLessThan(4000);
    const again = cameraWithin(pulled.camera, 0.46, 45, 1900);
    expect(again.distance).toBeCloseTo(1900);
  });

  it("counts meters per pixel across the shorter side", () => {
    expect(metersPerPixel(400, 1440, 900)).toBeCloseTo(400 / 900);
    expect(metersPerPixel(400, 390, 844)).toBeCloseTo(400 / 390);
  });

  it("lights finished shots whole and the current one so far", () => {
    expect(litMeters(shots, frame(-1, 0))).toEqual([0, 0]);
    expect(litMeters(shots, frame(0, 0.25))).toEqual([25, 0]);
    expect(litMeters(shots, frame(1, 0.5))).toEqual([100, 25]);
    expect(litMeters(shots, frame(2, 1))).toEqual([100, 50]);
  });

  it("stands the graduate at the end of the walked route", () => {
    expect(walkerAt(shots, frame(-1, 0))).toEqual([0, 0]);
    expect(walkerAt(shots, frame(0, 0.25))).toEqual([25, 0]);
    expect(walkerAt(shots, frame(1, 0))).toEqual([100, 0]);
    expect(walkerAt(shots, frame(1, 0.5))).toEqual([100, 25]);
    expect(walkerAt([], frame(0, 1))).toBeNull();
  });
});

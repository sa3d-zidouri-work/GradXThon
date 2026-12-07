// Lit office windows for the campus buildings at night: a small tile of warm panes on a dark
// facade, drawn once on a canvas and repeated over every wall (one tile per few meters, as
// extruded walls are mapped in meters). Part of "the whole night, alive" (night look).
// Owner: stream 4 (moments, sharing and offline).
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

/** One tile covers this many meters of wall: a bay of windows on one floor. */
export const windowTile = { width: 7, height: 4 };

export function makeWindowTexture(lit: string, dark: string): CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = dark;
    context.fillRect(0, 0, size, size);
    context.fillStyle = lit;
    for (const left of [8, 36]) context.fillRect(left, 18, 20, 26);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / windowTile.width, 1 / windowTile.height);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

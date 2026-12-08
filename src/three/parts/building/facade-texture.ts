// The KFUPM-style facade every campus building wears: sand-colored concrete with deep window
// bays in rows of floors, a recessed ground-floor arcade line and a parapet band. One canvas
// covers 16 x 16 m (4 bays of 4 m by 4 floors) and repeats in meters along every wall; a
// second canvas lights a fixed pattern of windows at night. Shared by all buildings.
// Detailed 3D landmark parts (feature 16). Owner: landmark parts (src/three/parts).
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

/** Meters one texture tile covers, across and up. */
export const facadeTileMeters = 16;

const size = 256;
const bays = 4;
const floors = 4;

function paint(
  drawWindow: (
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    lit: boolean,
  ) => void,
  background: string,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.fillRect(0, 0, size, size);
    const bayW = size / bays;
    const floorH = size / floors;
    let seed = 11;
    for (let floor = 0; floor < floors; floor++) {
      for (let bay = 0; bay < bays; bay++) {
        seed = (seed * 9301 + 49297) % 233280;
        const lit = seed / 233280 > 0.35;
        drawWindow(
          context,
          bay * bayW + bayW * 0.18,
          floor * floorH + floorH * 0.22,
          bayW * 0.64,
          floorH * 0.5,
          lit,
        );
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / facadeTileMeters, 1 / facadeTileMeters);
  texture.anisotropy = 4;
  return texture;
}

/** A flat roof: pale concrete slabs, a parapet line and rooftop air units. */
function paintRoof(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#d8cfbd";
    context.fillRect(0, 0, size, size);
    context.strokeStyle = "#cdc4b1";
    context.lineWidth = 2;
    for (let line = 0; line <= size; line += size / 4) {
      context.beginPath();
      context.moveTo(line, 0);
      context.lineTo(line, size);
      context.moveTo(0, line);
      context.lineTo(size, line);
      context.stroke();
    }
    context.fillStyle = "#bcc2c9";
    context.fillRect(150, 150, 52, 34);
    context.fillStyle = "#8d949d";
    context.beginPath();
    context.arc(176, 167, 9, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / facadeTileMeters, 1 / facadeTileMeters);
  return texture;
}

let shared: { wall: CanvasTexture; glow: CanvasTexture; roof: CanvasTexture } | null = null;

/** The wall color map, the night window glow map and the roof, built once per page. */
export function facadeTextures() {
  shared ??= {
    wall: paint((context, x, y, w, h) => {
      context.fillStyle = "#b7aa92";
      context.fillRect(x - 4, y - 4, w + 8, h + 8);
      context.fillStyle = "#2c3644";
      context.fillRect(x, y, w, h);
      context.fillStyle = "#d9cfbb";
      context.fillRect(x - 6, y + h + 4, w + 12, 5);
    }, "#e6dcc8"),
    glow: paint((context, x, y, w, h, lit) => {
      context.fillStyle = lit ? "#ffcf8a" : "#141a24";
      context.fillRect(x, y, w, h);
    }, "#000000"),
    roof: paintRoof(),
  };
  return shared;
}

// A part's name drawn on a small canvas for a floating tag in the 3D stadium: white Arabic
// text on a dark pill with a gold edge, repainted once the app's font has loaded.
// Part of "the stadium as a living model". Owner: stream 4 (moments, sharing and offline).
import { CanvasTexture, SRGBColorSpace } from "three";

const height = 112;
const font = '700 52px "IBM Plex Sans Arabic", system-ui, sans-serif';

function paint(canvas: HTMLCanvasElement, text: string) {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + 96;
  canvas.height = height;
  context.font = font;
  context.fillStyle = "rgb(7 16 48 / 0.85)";
  context.strokeStyle = "#f0ba4f";
  context.lineWidth = 4;
  context.beginPath();
  context.roundRect(2, 2, canvas.width - 4, height - 4, (height - 4) / 2);
  context.fill();
  context.stroke();
  context.fillStyle = "#ffffff";
  context.direction = document.documentElement.dir === "ltr" ? "ltr" : "rtl";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, canvas.width / 2, height / 2 + 2);
}

/** The tag's texture and its width-to-height ratio. */
export function nameTagTexture(text: string): { texture: CanvasTexture; aspect: () => number } {
  const canvas = document.createElement("canvas");
  paint(canvas, text);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  void document.fonts?.ready.then(() => {
    paint(canvas, text);
    texture.needsUpdate = true;
  });
  return { texture, aspect: () => canvas.width / canvas.height };
}

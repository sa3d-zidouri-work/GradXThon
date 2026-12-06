// A soft round glow drawn once on a small canvas, used as the sprite for firework sparks.
// Feature 19 (cap toss and fireworks finale). Owner: stream 4 (moments, sharing and offline).
import { CanvasTexture } from "three";

export function makeGlowTexture(): CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.25, "rgba(255,255,255,0.8)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
}

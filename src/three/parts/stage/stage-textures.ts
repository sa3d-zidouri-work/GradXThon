// Canvas textures for the stage set: the mosaic LED columns (blue and teal tiles, like the
// Class 55 stage) and the end towers' lit faces with the class title and a crest ring. The
// title text comes from the caller (data). Detailed 3D landmark parts (feature 17).
// Owner: landmark parts (src/three/parts).
import { CanvasTexture, SRGBColorSpace } from "three";

const font = '"Readex Pro Variable", system-ui, sans-serif';
const tileColors = ["#0d2a6b", "#1747b8", "#2a7bff", "#38c7ff", "#7ee0ff", "#0f6f8f", "#e8f6ff"];

function finish(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Tiles in a fixed pseudo-random pattern, so every load looks the same. */
export function makeMosaicTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#050b1c";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const tile = 16;
    let seed = 7;
    for (let y = 0; y < canvas.height; y += tile) {
      for (let x = 0; x < canvas.width; x += tile) {
        seed = (seed * 9301 + 49297) % 233280;
        const pick = Math.floor((seed / 233280) * tileColors.length * 1.6);
        if (pick >= tileColors.length) continue;
        context.fillStyle = tileColors[pick];
        context.fillRect(x + 1, y + 1, tile - 2, tile - 2);
      }
    }
  }
  return finish(canvas);
}

/** A tower face: blue light wash, a crest ring at the top and the title in stacked lines. */
export function makeTowerTexture(titleLines: string[]): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1152;
  const texture = finish(canvas);
  paintTower(texture, titleLines);
  return texture;
}

/** Paints (or repaints, once the Arabic web font has loaded) a tower face. */
export function paintTower(texture: CanvasTexture, titleLines: string[]) {
  const canvas = texture.image as HTMLCanvasElement;
  const context = canvas.getContext("2d");
  if (!context) return;
  const wash = context.createLinearGradient(0, 0, 0, canvas.height);
  wash.addColorStop(0, "#9fd8ff");
  wash.addColorStop(0.35, "#3d8cff");
  wash.addColorStop(1, "#173c9e");
  context.fillStyle = wash;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(255,255,255,0.85)";
  context.lineWidth = 8;
  for (const radius of [70, 50]) {
    context.beginPath();
    context.arc(128, 170, radius, 0, Math.PI * 2);
    context.stroke();
  }
  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  titleLines.forEach((line, index) => {
    context.font = `700 ${index === titleLines.length - 1 ? 92 : 58}px ${font}`;
    context.fillText(line, 128, 420 + index * 110);
  });
  texture.needsUpdate = true;
}

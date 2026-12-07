// The round number sign over a stadium gate, painted on a canvas so the number always matches
// the gate id in data/seating-layout.json. Detailed 3D landmark parts (features 11, 18).
// Owner: landmark parts (src/three/parts).
import { CanvasTexture, SRGBColorSpace } from "three";

export function makeGateSign(gateNumber: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#0b3d2a";
    context.beginPath();
    context.arc(64, 64, 60, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#d49a2a";
    context.lineWidth = 6;
    context.stroke();
    context.fillStyle = "#ffffff";
    context.font = "700 76px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(gateNumber), 64, 70);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

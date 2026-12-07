// The color for how full a lot is: green when empty, gold half way, red when full, grey when
// unknown. Shared by the parking panel, the 3D lots and the 2D map. Feature 21.
// The blend runs in linear light, exactly as three.js Color.lerp does, but without importing
// three.js, so the 2D panels do not pull the 3D engine into the first page load.
// Owner: stream 7 (campus, buses and exit).

type Rgb = [number, number, number];

const unknownColor = "#6b7385";
const emptyColor = linearFromHex("#3fae6a");
const halfColor = linearFromHex("#f5c542");
const fullColor = linearFromHex("#d9534f");

function toLinear(channel: number): number {
  return channel < 0.04045
    ? channel * 0.0773993808
    : (channel * 0.9478672986 + 0.0521327014) ** 2.4;
}

function toDisplay(channel: number): number {
  return channel < 0.0031308 ? channel * 12.92 : 1.055 * channel ** 0.41666 - 0.055;
}

function linearFromHex(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255].map((byte) => toLinear(byte / 255)) as Rgb;
}

function hexFromLinear(color: Rgb): string {
  const bytes = color.map((channel) =>
    Math.round(Math.min(Math.max(toDisplay(channel) * 255, 0), 255)),
  );
  return `#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function blend(from: Rgb, to: Rgb, share: number): Rgb {
  return from.map((channel, index) => channel + (to[index] - channel) * share) as Rgb;
}

export function fillColor(share: number | null | undefined): string {
  if (share === null || share === undefined) return unknownColor;
  const color =
    share < 0.5
      ? blend(emptyColor, halfColor, share * 2)
      : blend(halfColor, fullColor, (share - 0.5) * 2);
  return hexFromLinear(color);
}

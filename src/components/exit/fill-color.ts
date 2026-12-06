// The color for how full a lot is: green when empty, gold half way, red when full, grey when
// unknown. Shared by the parking panel, the 3D lots and the 2D map. Feature 21.
// Owner: stream 7 (campus, buses and exit).
import { Color } from "three";

const unknownColor = "#6b7385";
const emptyColor = new Color("#3fae6a");
const halfColor = new Color("#f5c542");
const fullColor = new Color("#d9534f");

export function fillColor(share: number | null | undefined): string {
  if (share === null || share === undefined) return unknownColor;
  const color =
    share < 0.5
      ? emptyColor.clone().lerp(halfColor, share * 2)
      : halfColor.clone().lerp(fullColor, (share - 0.5) * 2);
  return `#${color.getHexString()}`;
}

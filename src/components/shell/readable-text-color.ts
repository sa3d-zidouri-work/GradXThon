// Picks white or night text for a colored background (a bus line) so the words
// always pass WCAG AA contrast, whatever color the data gives. Requirement: readable on every
// device (all-devices and UI criteria). Owner: stream 3 (app shell).
import { nightColor } from "@/lib/theme-colors";

const white = "#ffffff";

function channelLight(value: number): number {
  const share = value / 255;
  return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a "#rrggbb" color, from 0 (black) to 1 (white). */
function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    channelLight(parseInt(hex.slice(start, start + 2), 16)),
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The WCAG contrast ratio between two "#rrggbb" colors, from 1 to 21. */
export function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** White or night, whichever reads better on the background. */
export function readableTextColor(background: string): string {
  return contrastRatio(background, white) >= contrastRatio(background, nightColor)
    ? white
    : nightColor;
}

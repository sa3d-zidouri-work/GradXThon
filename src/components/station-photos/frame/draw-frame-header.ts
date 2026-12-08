// The top of a framed snapshot: the KFUPM lockup at the start edge, and the class with the
// day the snapshot was taken at the other edge. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
import type { FrameContent } from "./draw-frame";
import { roundedBox, writeFitted } from "./draw-parts";
import type { FrameLayout } from "./frame-layout";
import { bodyFont, type FrameLook } from "./frame-look";

type Context = CanvasRenderingContext2D;

/** Start and end edges of the frame for the reading direction. */
export function edges(layout: FrameLayout, direction: "rtl" | "ltr") {
  const left = layout.margin;
  const right = layout.width - layout.margin;
  return direction === "rtl" ? { start: right, end: left } : { start: left, end: right };
}

export function drawHeader(
  context: Context,
  content: FrameContent,
  layout: FrameLayout,
  look: FrameLook,
) {
  const { start, end } = edges(layout, content.direction);
  const isRtl = content.direction === "rtl";
  if (look.lockup) {
    const height = 96;
    const width = (look.lockup.width / look.lockup.height) * height;
    context.drawImage(look.lockup, isRtl ? start - width : start, layout.headerTop, width, height);
  }
  context.textAlign = "end";
  const pillWidth = 230;
  context.fillStyle = look.palette.brand;
  roundedBox(
    context,
    { x: isRtl ? end : end - pillWidth, y: layout.headerTop + 4, width: pillWidth, height: 54 },
    27,
  );
  context.fill();
  context.textAlign = "center";
  const pillCenter = isRtl ? end + pillWidth / 2 : end - pillWidth / 2;
  writeFitted(
    context,
    {
      text: content.classLabel,
      size: 30,
      weight: 700,
      family: bodyFont,
      color: look.palette.onBrand,
    },
    pillCenter,
    layout.headerTop + 42,
    pillWidth - 30,
  );
  writeFitted(
    context,
    {
      text: content.dateLine,
      size: 26,
      weight: 400,
      family: bodyFont,
      color: look.palette.inkQuiet,
    },
    pillCenter,
    layout.headerTop + 96,
    360,
  );
}

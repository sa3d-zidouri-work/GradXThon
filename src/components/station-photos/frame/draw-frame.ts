// Draws a framed station snapshot as a picture ready to share: the KFUPM lockup and the class
// on top, the photo (or, for "stamp only", the station's number on a brand panel) with the
// passport stamp, then the station, the graduate's name and college, a dot for every station
// and the hashtags. Follows the page's light or dark look and reads right to left in Arabic.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { readableTextColor } from "@/components/shell/readable-text-color";
import {
  drawCoverPicture,
  drawStamp,
  drawStationDots,
  roundedBox,
  type StampWords,
  writeFitted,
} from "./draw-parts";
import { type FrameFormat, type FrameLayout, frameLayouts } from "./frame-layout";
import { drawHeader, edges } from "./draw-frame-header";
import { drawStampPanel } from "./draw-stamp-panel";
import { bodyFont, displayFont, type FrameLook } from "./frame-look";

export interface FrameContent {
  /** The graduate's photo; null draws the stamp-only panel. */
  photo: ImageBitmap | null;
  stationOrder: number;
  stationCount: number;
  stationOf: string;
  stationTitle: string;
  personName: string;
  collegeName: string;
  collegeColor: string;
  classLabel: string;
  dateLine: string;
  hashtags: string;
  stamp: StampWords;
  direction: "rtl" | "ltr";
}

type Context = CanvasRenderingContext2D;

export function drawFrame(content: FrameContent, format: FrameFormat, look: FrameLook) {
  const layout = frameLayouts[format];
  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  context.direction = content.direction;
  context.fillStyle = look.palette.page;
  context.fillRect(0, 0, layout.width, layout.height);
  if (look.pattern) {
    context.globalAlpha = look.isDark ? 0.3 : 0.14;
    context.drawImage(look.pattern, -220, -140, 1500, 844);
    context.globalAlpha = 1;
  }
  drawHeader(context, content, layout, look);
  if (content.photo) drawPhoto(context, content, layout, look);
  else drawStampPanel(context, content, layout, look);
  drawWords(context, content, layout, look);
  return canvas;
}

function drawPhoto(context: Context, content: FrameContent, layout: FrameLayout, look: FrameLook) {
  const box = layout.photo;
  drawCoverPicture(context, content.photo!, box, 36);
  context.save();
  roundedBox(context, box, 36);
  context.clip();
  context.fillStyle = content.collegeColor;
  context.fillRect(box.x, box.y, box.width, 12);
  context.restore();
  const isRtl = content.direction === "rtl";
  const inset = layout.stampRadius + 30;
  drawStamp(
    context,
    { x: isRtl ? box.x + inset : box.x + box.width - inset, y: box.y + box.height - 24 },
    layout.stampRadius,
    content.stamp,
    { ink: look.palette.green, fill: look.palette.page },
  );
}

function drawWords(context: Context, content: FrameContent, layout: FrameLayout, look: FrameLook) {
  const { start } = edges(layout, content.direction);
  const room = layout.photo.width - (content.photo ? layout.stampRadius * 2 + 70 : 0);
  const { palette } = look;
  context.textAlign = "start";
  writeFitted(
    context,
    { text: content.stationOf, size: 34, weight: 400, family: bodyFont, color: palette.inkQuiet },
    start,
    layout.lines.stationOf,
    room,
  );
  writeFitted(
    context,
    {
      text: content.stationTitle,
      size: 80,
      weight: 700,
      family: displayFont,
      color: palette.brand,
    },
    start,
    layout.lines.title,
    room,
  );
  writeFitted(
    context,
    { text: content.personName, size: 44, weight: 700, family: bodyFont, color: palette.ink },
    start,
    layout.lines.name,
    room,
  );
  context.font = `700 28px ${bodyFont}`;
  const chipWidth = Math.min(context.measureText(content.collegeName).width + 48, room);
  const isRtl = content.direction === "rtl";
  context.fillStyle = content.collegeColor;
  roundedBox(
    context,
    { x: isRtl ? start - chipWidth : start, y: layout.lines.chip, width: chipWidth, height: 54 },
    27,
  );
  context.fill();
  context.textAlign = "center";
  writeFitted(
    context,
    {
      text: content.collegeName,
      size: 28,
      weight: 700,
      family: bodyFont,
      color: readableTextColor(content.collegeColor),
    },
    isRtl ? start - chipWidth / 2 : start + chipWidth / 2,
    layout.lines.chip + 37,
    chipWidth - 24,
  );
  drawStationDots(
    context,
    layout.width / 2,
    layout.dotsY,
    content.stationCount,
    content.stationOrder,
    { done: palette.brand, current: palette.gold, ahead: palette.line },
    content.direction,
  );
  writeFitted(
    context,
    { text: content.hashtags, size: 30, weight: 700, family: bodyFont, color: palette.goldInk },
    layout.width / 2,
    layout.hashtagsY,
    layout.width - layout.margin * 2,
  );
}

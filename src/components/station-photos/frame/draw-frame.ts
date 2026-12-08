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

/** Start and end edges of the frame for the reading direction. */
function edges(layout: FrameLayout, direction: "rtl" | "ltr") {
  const left = layout.margin;
  const right = layout.width - layout.margin;
  return direction === "rtl" ? { start: right, end: left } : { start: left, end: right };
}

function drawHeader(context: Context, content: FrameContent, layout: FrameLayout, look: FrameLook) {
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

/** "Stamp only": the station's big number on a deep brand panel, the stamp in the middle. */
function drawStampPanel(
  context: Context,
  content: FrameContent,
  layout: FrameLayout,
  look: FrameLook,
) {
  const box = layout.photo;
  context.save();
  roundedBox(context, box, 36);
  context.clip();
  const glow = context.createRadialGradient(
    box.x + box.width / 2,
    box.y + box.height * 0.4,
    40,
    box.x + box.width / 2,
    box.y + box.height / 2,
    box.width * 0.8,
  );
  glow.addColorStop(0, look.palette.brand);
  glow.addColorStop(1, look.palette.brandDeep);
  context.fillStyle = look.isDark ? look.palette.brandDeep : glow;
  context.fillRect(box.x, box.y, box.width, box.height);
  if (look.pattern) {
    context.globalAlpha = 0.35;
    context.drawImage(look.pattern, box.x - 300, box.y + box.height - 640, 1400, 788);
    context.globalAlpha = 1;
  }
  context.textAlign = "center";
  context.font = `700 ${Math.round(box.height * 0.8)}px ${displayFont}`;
  context.fillStyle = "rgb(255 255 255 / 0.08)";
  context.fillText(String(content.stationOrder), box.x + box.width / 2, box.y + box.height * 0.82);
  context.fillStyle = content.collegeColor;
  context.fillRect(box.x, box.y, box.width, 12);
  context.restore();
  drawStamp(
    context,
    { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    Math.min(box.width, box.height) * 0.3,
    content.stamp,
    { ink: look.palette.gold, fill: "rgb(0 0 0 / 0.18)" },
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

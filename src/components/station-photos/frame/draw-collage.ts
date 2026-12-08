// Draws "my journey in pictures" as one story-sized picture (1080 x 1920): the KFUPM lockup,
// the graduate's name and college, then a tile for every station (its snapshot, its stamp, or
// an empty numbered tile) and how many are done. Follows the page's light or dark look and
// reads right to left in Arabic. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
import { readableTextColor } from "@/components/shell/readable-text-color";
import type { FramePhoto } from "./draw-frame";
import { drawCoverPicture, roundedBox, writeFitted } from "./draw-parts";
import { bodyFont, displayFont, type FrameLook } from "./frame-look";

export interface CollageTile {
  order: number;
  title: string;
  /** The snapshot's photo, made tile-sized; null for a stamp-only snapshot. */
  photo: FramePhoto | null;
  isTaken: boolean;
}

export interface CollageContent {
  heading: string;
  personName: string;
  collegeName: string;
  collegeColor: string;
  countLine: string;
  hashtags: string;
  tiles: CollageTile[];
  direction: "rtl" | "ltr";
}

const width = 1080;
const height = 1920;
const margin = 60;
const columns = 3;
const gap = 24;
const gridTop = 420;
const gridBottom = 1780;

export function drawCollage(content: CollageContent, look: FrameLook): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  const { palette } = look;
  const isRtl = content.direction === "rtl";
  context.direction = content.direction;
  context.fillStyle = palette.page;
  context.fillRect(0, 0, width, height);
  if (look.pattern) {
    context.globalAlpha = look.isDark ? 0.3 : 0.14;
    context.drawImage(look.pattern, -220, -160, 1500, 844);
    context.globalAlpha = 1;
  }
  if (look.lockup) {
    const lockupWidth = (look.lockup.width / look.lockup.height) * 96;
    context.drawImage(
      look.lockup,
      isRtl ? width - margin - lockupWidth : margin,
      70,
      lockupWidth,
      96,
    );
  }
  const start = isRtl ? width - margin : margin;
  context.textAlign = "start";
  writeFitted(
    context,
    { text: content.heading, size: 84, weight: 700, family: displayFont, color: palette.brand },
    start,
    270,
    width - margin * 2,
  );
  writeFitted(
    context,
    { text: content.personName, size: 44, weight: 700, family: bodyFont, color: palette.ink },
    start,
    340,
    600,
  );
  context.font = `700 28px ${bodyFont}`;
  const chipWidth = context.measureText(content.collegeName).width + 48;
  context.fillStyle = content.collegeColor;
  roundedBox(
    context,
    { x: isRtl ? margin : width - margin - chipWidth, y: 300, width: chipWidth, height: 54 },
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
    isRtl ? margin + chipWidth / 2 : width - margin - chipWidth / 2,
    337,
    chipWidth - 24,
  );
  drawTiles(context, content, look);
  writeFitted(
    context,
    { text: content.hashtags, size: 30, weight: 700, family: bodyFont, color: palette.goldInk },
    width / 2,
    1862,
    width - margin * 2,
  );
  return canvas;
}

function drawTiles(context: CanvasRenderingContext2D, content: CollageContent, look: FrameLook) {
  const { palette } = look;
  const rows = Math.ceil((content.tiles.length + 1) / columns);
  const tileWidth = (width - margin * 2 - gap * (columns - 1)) / columns;
  const tileHeight = (gridBottom - gridTop - gap * (rows - 1)) / rows;
  const cells = [...content.tiles, null];
  cells.forEach((tile, index) => {
    const column = index % columns;
    const x =
      content.direction === "rtl"
        ? width - margin - (column + 1) * tileWidth - column * gap
        : margin + column * (tileWidth + gap);
    const box = {
      x,
      y: gridTop + Math.floor(index / columns) * (tileHeight + gap),
      width: tileWidth,
      height: tileHeight,
    };
    context.textAlign = "center";
    if (!tile) {
      context.fillStyle = palette.gold;
      roundedBox(context, box, 28);
      context.fill();
      writeFitted(
        context,
        {
          text: content.countLine,
          size: 44,
          weight: 700,
          family: displayFont,
          color: palette.onGold,
        },
        box.x + box.width / 2,
        box.y + box.height / 2 + 16,
        box.width - 30,
      );
      return;
    }
    if (tile.photo) drawCoverPicture(context, tile.photo, box, 28);
    else {
      context.fillStyle = tile.isTaken ? palette.brandDeep : palette.card;
      roundedBox(context, box, 28);
      context.fill();
      if (!tile.isTaken) {
        context.setLineDash([14, 10]);
        context.lineWidth = 3;
        context.strokeStyle = palette.line;
        context.stroke();
        context.setLineDash([]);
      }
      context.font = `700 150px ${displayFont}`;
      context.fillStyle = tile.isTaken ? palette.gold : palette.line;
      context.fillText(String(tile.order), box.x + box.width / 2, box.y + box.height / 2 + 50);
    }
    context.fillStyle = "rgb(0 0 0 / 0.6)";
    roundedBox(
      context,
      { x: box.x + 12, y: box.y + box.height - 60, width: box.width - 24, height: 46 },
      23,
    );
    context.fill();
    writeFitted(
      context,
      {
        text: `${tile.order}. ${tile.title}`,
        size: 24,
        weight: 700,
        family: bodyFont,
        color: "#ffffff",
      },
      box.x + box.width / 2,
      box.y + box.height - 29,
      box.width - 48,
    );
  });
}

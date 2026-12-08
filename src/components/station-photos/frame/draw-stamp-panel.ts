// "Stamp only", for a graduate who shares the station without a photo: the station's big
// number on a deep KFUPM panel with the brand's slanted lines, and the passport stamp in the
// middle. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { FrameContent } from "./draw-frame";
import { drawStamp, roundedBox } from "./draw-parts";
import type { FrameLayout } from "./frame-layout";
import { displayFont, type FrameLook } from "./frame-look";

type Context = CanvasRenderingContext2D;

/** "Stamp only": the station's big number on a deep brand panel, the stamp in the middle. */
export function drawStampPanel(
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

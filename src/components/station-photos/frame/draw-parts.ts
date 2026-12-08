// The small pieces a framed snapshot is drawn from: words that shrink to fit their space, the
// passport stamp (the same "done" stamp the station card shows), the row of station dots, a
// pill and a picture cropped into a rounded box. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
import { type Box, coverCrop } from "./frame-layout";

type Context = CanvasRenderingContext2D;

export interface Words {
  text: string;
  size: number;
  weight: number;
  family: string;
  color: string;
}

/** Writes words at (x, y), shrinking them until they fit the width. Returns the width used. */
export function writeFitted(
  context: Context,
  words: Words,
  x: number,
  y: number,
  maxWidth: number,
) {
  let size = words.size;
  do {
    context.font = `${words.weight} ${size}px ${words.family}`;
    size -= 2;
  } while (context.measureText(words.text).width > maxWidth && size > 16);
  context.fillStyle = words.color;
  context.fillText(words.text, x, y);
  return context.measureText(words.text).width;
}

export interface StampWords {
  top: string;
  middle: string;
  bottom: string;
}

/** The passport stamp: a double ring, tilted, with the class, "done" and the station number. */
export function drawStamp(
  context: Context,
  center: { x: number; y: number },
  radius: number,
  words: StampWords,
  colors: { ink: string; fill: string },
) {
  context.save();
  context.translate(center.x, center.y);
  context.rotate((-14 * Math.PI) / 180);
  context.fillStyle = colors.fill;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = colors.ink;
  for (const [ring, width] of [
    [radius - 8, radius * 0.05],
    [radius - 22, radius * 0.025],
  ]) {
    context.lineWidth = width;
    context.beginPath();
    context.arc(0, 0, ring, 0, Math.PI * 2);
    context.stroke();
  }
  context.textAlign = "center";
  const family = '"IBM Plex Sans Arabic", sans-serif';
  const line = (text: string, y: number, size: number) =>
    writeFitted(
      context,
      { text, size, weight: 700, family, color: colors.ink },
      0,
      y,
      radius * 1.3,
    );
  line(words.top, -radius * 0.34, radius * 0.2);
  line(`✓ ${words.middle}`, radius * 0.14, radius * 0.4);
  line(words.bottom, radius * 0.5, radius * 0.2);
  context.restore();
}

/** One dot per station: passed ones filled, this one bigger in gold, the rest as rings. */
export function drawStationDots(
  context: Context,
  centerX: number,
  y: number,
  stationCount: number,
  current: number,
  colors: { done: string; current: string; ahead: string },
  direction: "rtl" | "ltr",
) {
  const gap = 46;
  const first = centerX - ((stationCount - 1) * gap) / 2;
  for (let order = 1; order <= stationCount; order++) {
    const step = direction === "rtl" ? stationCount - order : order - 1;
    const x = first + step * gap;
    context.beginPath();
    context.arc(x, y, order === current ? 15 : 9, 0, Math.PI * 2);
    if (order <= current) {
      context.fillStyle = order === current ? colors.current : colors.done;
      context.fill();
    } else {
      context.lineWidth = 3;
      context.strokeStyle = colors.ahead;
      context.stroke();
    }
  }
}

/** A rounded box path, ready to fill or clip. */
export function roundedBox(context: Context, box: Box, radius: number) {
  context.beginPath();
  context.roundRect(box.x, box.y, box.width, box.height, radius);
}

/** Draws a picture cropped to fill a rounded box. */
export function drawCoverPicture(
  context: Context,
  picture: CanvasImageSource & { width: number; height: number },
  box: Box,
  radius: number,
) {
  const crop = coverCrop(picture.width, picture.height, box);
  context.save();
  roundedBox(context, box, radius);
  context.clip();
  context.drawImage(
    picture,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    box.x,
    box.y,
    box.width,
    box.height,
  );
  context.restore();
}

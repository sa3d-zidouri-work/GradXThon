// Paints what the stadium screens show: the class title over a moving light sweep, or, at a
// graduate's moment, their name in large letters. Text is drawn by the browser's own canvas,
// which shapes it and orders it in the page's reading direction (Arabic right to left). Features 17 and 45.
// Owner: stream 5 (3D stadium and world).

/** What the screens say. With a name, the screens celebrate that graduate. */
export interface ScreenMessage {
  title: string;
  name?: string;
  subtitle?: string;
}

export const screenSize = { width: 640, height: 360 };

const font = '"Readex Pro Variable", system-ui, sans-serif';

/** Draws one frame. `phase` (0 to 1, looping) moves the light sweep. */
export function paintScreen(
  context: CanvasRenderingContext2D,
  message: ScreenMessage,
  phase: number,
) {
  const { width, height } = screenSize;
  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#0a2a4f");
  background.addColorStop(1, "#0d5c63");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  const sweepX = phase * width * 1.6 - width * 0.3;
  const sweep = context.createLinearGradient(sweepX - 120, 0, sweepX + 120, 0);
  sweep.addColorStop(0, "rgba(255,255,255,0)");
  sweep.addColorStop(0.5, "rgba(255,255,255,0.16)");
  sweep.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = sweep;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(245,197,66,0.85)";
  context.lineWidth = 6;
  context.strokeRect(12, 12, width - 24, height - 24);

  context.direction = document.documentElement.dir === "ltr" ? "ltr" : "rtl";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#ffffff";

  if (message.name) {
    context.font = `500 34px ${font}`;
    context.fillText(message.title, width / 2, 70);
    context.fillStyle = "#f5c542";
    context.font = `800 ${fitFontSize(context, message.name, width - 80, 92)}px ${font}`;
    context.fillText(message.name, width / 2, height / 2 + 6);
    if (message.subtitle) {
      context.fillStyle = "#ffffff";
      context.font = `400 30px ${font}`;
      context.fillText(message.subtitle, width / 2, height - 70);
    }
    return;
  }
  drawCap(context, width / 2, 120);
  context.font = `700 ${fitFontSize(context, message.title, width - 80, 60)}px ${font}`;
  context.fillText(message.title, width / 2, 240);
}

/** The largest font size up to `largest` at which the text fits `maxWidth`. */
function fitFontSize(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  largest: number,
): number {
  context.font = `800 ${largest}px ${font}`;
  const measured = context.measureText(text).width;
  return measured <= maxWidth ? largest : Math.floor((largest * maxWidth) / measured);
}

/** A simple graduation cap: a diamond board, a crown and a gold tassel. */
function drawCap(context: CanvasRenderingContext2D, x: number, y: number) {
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.moveTo(x, y - 40);
  context.lineTo(x + 80, y - 10);
  context.lineTo(x, y + 20);
  context.lineTo(x - 80, y - 10);
  context.closePath();
  context.fill();
  context.fillRect(x - 42, y + 2, 84, 34);
  context.strokeStyle = "#f5c542";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x, y - 10);
  context.lineTo(x + 60, y + 6);
  context.lineTo(x + 60, y + 50);
  context.stroke();
}

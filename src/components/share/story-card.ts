// Draws the story card (1080 x 1920, the size of a Snapchat or WhatsApp status): the night
// stadium, the gold cap, the graduate's name and college, and the countdown, written right to
// left for Arabic and left to right for English.
// Feature 26 (story card). Owner: stream 4 (moments, sharing and offline).
import { between, seededRandom } from "@/components/moments/effects/random";

export interface StoryCardContent {
  batchLabel: string;
  name: string;
  collegeName: string;
  collegeColor: string;
  headline: string;
  dateLine: string;
  venue: string;
  footer: string;
  direction: "rtl" | "ltr";
}

const WIDTH = 1080;
const HEIGHT = 1920;
const FONT = '"Readex Pro Variable", sans-serif';
const GOLD = "#f5c542";
/** Where the stadium sits on the card, leaving the bottom strip for the footer. */
const STADIUM_Y = 1620;

export async function drawStoryCard(content: StoryCardContent): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`700 96px ${FONT}`),
    document.fonts.load(`400 40px ${FONT}`),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  drawSky(context);
  drawStadium(context, content.collegeColor);
  drawCap(context, WIDTH / 2, 600, 1.7);
  drawWords(context, content);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png"),
  );
}

function drawSky(context: CanvasRenderingContext2D) {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#1d2750");
  sky.addColorStop(0.6, "#0b1020");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const random = seededRandom(57);
  context.fillStyle = "rgba(243, 241, 234, 0.7)";
  for (let star = 0; star < 90; star++) {
    context.beginPath();
    context.arc(
      between(random, 0, WIDTH),
      between(random, 0, 1200),
      between(random, 1, 3),
      0,
      Math.PI * 2,
    );
    context.fill();
  }
}

/** The stadium seen from the stands: the track, the field, and floodlight beams. */
function drawStadium(context: CanvasRenderingContext2D, collegeColor: string) {
  for (const side of [-1, 1]) {
    const beam = context.createLinearGradient(
      WIDTH / 2 + side * 520,
      STADIUM_Y - 320,
      WIDTH / 2,
      STADIUM_Y + 20,
    );
    beam.addColorStop(0, "rgba(255, 224, 138, 0.2)");
    beam.addColorStop(1, "rgba(255, 224, 138, 0)");
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(WIDTH / 2 + side * 540, STADIUM_Y - 360);
    context.lineTo(WIDTH / 2 + side * 40, STADIUM_Y + 40);
    context.lineTo(WIDTH / 2 + side * 380, STADIUM_Y + 80);
    context.fill();
  }
  ellipse(context, STADIUM_Y, 640, 200, "#6e2a26");
  ellipse(context, STADIUM_Y, 500, 140, "#1f6b3a");
  ellipse(context, STADIUM_Y, 150, 40, collegeColor);
  context.strokeStyle = "rgba(243, 241, 234, 0.35)";
  context.lineWidth = 3;
  context.beginPath();
  context.ellipse(WIDTH / 2, STADIUM_Y, 570, 170, 0, 0, Math.PI * 2);
  context.stroke();
}

function ellipse(
  context: CanvasRenderingContext2D,
  centerY: number,
  radiusX: number,
  radiusY: number,
  color: string,
) {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(WIDTH / 2, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.fill();
}

/** The same cap as the app icon (public/icons/icon.svg), drawn from its paths. */
function drawCap(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  scale: number,
) {
  context.save();
  context.translate(centerX - 256 * scale, centerY - 200 * scale);
  context.scale(scale, scale);
  context.shadowColor = "rgba(245, 197, 66, 0.55)";
  context.shadowBlur = 60;
  context.fillStyle = "#c99a25";
  context.fill(new Path2D("M166 222 L166 286 Q256 330 346 286 L346 222 Q256 262 166 222 Z"));
  context.fillStyle = GOLD;
  context.fill(new Path2D("M256 104 L432 180 L256 256 L80 180 Z"));
  context.shadowBlur = 0;
  context.strokeStyle = "#f3f1ea";
  context.lineWidth = 7;
  context.lineCap = "round";
  context.stroke(new Path2D("M256 180 L388 204 L388 286"));
  context.fillStyle = "#f3f1ea";
  context.fill(
    new Path2D(
      "M377 290 a8 8 0 0 1 8 -8 h6 a8 8 0 0 1 8 8 v28 a8 8 0 0 1 -8 8 h-6 a8 8 0 0 1 -8 -8 Z",
    ),
  );
  context.restore();
}

function drawWords(context: CanvasRenderingContext2D, content: StoryCardContent) {
  context.direction = content.direction;
  context.textAlign = "center";
  const write = (text: string, y: number, size: number, color: string, weight = 400) => {
    let fontSize = size;
    do {
      context.font = `${weight} ${fontSize}px ${FONT}`;
      fontSize -= 4;
    } while (context.measureText(text).width > WIDTH - 120 && fontSize > 24);
    context.fillStyle = color;
    context.fillText(text, WIDTH / 2, y);
  };
  write(content.batchLabel, 220, 60, GOLD, 700);
  write(content.name, 1000, 104, "#f3f1ea", 700);
  context.fillStyle = content.collegeColor;
  context.beginPath();
  context.roundRect(WIDTH / 2 - 420, 1050, 840, 84, 42);
  context.fill();
  write(content.collegeName, 1108, 42, "#ffffff", 700);
  write(content.headline, 1240, 64, GOLD, 700);
  write(content.dateLine, 1310, 40, "#f3f1ea");
  write(content.venue, 1366, 34, "#aab1c8");
  write(content.footer, 1885, 34, "#aab1c8");
}

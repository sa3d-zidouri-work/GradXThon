// Paints the word spelled in light seats on the north stand ("KFUPM") onto a canvas texture
// that wraps the swept stand mesh. Feature 11. Owner: stream 5 (3D stadium and world).
import { CanvasTexture, SRGBColorSpace } from "three";

interface LetterBand {
  word: string;
  seatColor: string;
  letterColor: string;
  /** Texture u range the word spans (along the stand). */
  uStart: number;
  uEnd: number;
  /** Texture v range of the seat rows (up the stand). */
  vStart: number;
  vEnd: number;
}

const width = 2048;
const height = 256;

export function makeSeatLettersTexture(band: LetterBand): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paintLetters(context, band);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function paintLetters(context: CanvasRenderingContext2D, band: LetterBand) {
  context.fillStyle = band.seatColor;
  context.fillRect(0, 0, width, height);

  // Canvas y grows downward while texture v grows upward, so the top row is at the top.
  const top = (1 - band.vEnd) * height;
  const bottom = (1 - band.vStart) * height;
  const left = band.uStart * width;
  const right = band.uEnd * width;
  const letterHeight = (bottom - top) * 0.82;
  const slotWidth = (right - left) / band.word.length;

  context.fillStyle = band.letterColor;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `900 ${letterHeight}px system-ui, sans-serif`;
  [...band.word].forEach((letter, index) => {
    const centerX = left + slotWidth * (index + 0.5);
    const measured = context.measureText(letter).width;
    const stretch = Math.min((slotWidth * 0.7) / measured, 1.8);
    context.save();
    context.translate(centerX, (top + bottom) / 2);
    context.scale(stretch, 1);
    context.fillText(letter, 0, 0);
    context.restore();
  });
}

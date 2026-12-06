// A canvas texture that holds what the stadium screens show and repaints itself on demand.
// Kept as a small class so the React hook only asks it to paint.
// Features 17 and 45. Owner: stream 5 (3D stadium and world).
import { CanvasTexture, SRGBColorSpace } from "three";
import { paintScreen, screenSize, type ScreenMessage } from "./screen-feed";

export class ScreenFeedTexture {
  readonly texture: CanvasTexture;
  private readonly canvas: HTMLCanvasElement;
  private lastPaintSeconds = -1;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = screenSize.width;
    this.canvas.height = screenSize.height;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
  }

  /** Paints one frame; `phase` (0 to 1) moves the light sweep. */
  paint(message: ScreenMessage, phase = 0.5) {
    const context = this.canvas.getContext("2d");
    if (!context) return;
    paintScreen(context, message, phase);
    this.texture.needsUpdate = true;
  }

  /** Repaints at most `framesPerSecond` times a second, so the screens look like video. */
  tick(message: ScreenMessage, elapsedSeconds: number, framesPerSecond: number) {
    if (elapsedSeconds - this.lastPaintSeconds < 1 / framesPerSecond) return;
    this.lastPaintSeconds = elapsedSeconds;
    this.paint(message, (elapsedSeconds / 4) % 1);
  }

  dispose() {
    this.texture.dispose();
  }
}

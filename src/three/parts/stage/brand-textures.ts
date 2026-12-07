// KFUPM brand marks for the stage, taken from the organizers' logo files: the side screens show
// the full lockup (LOGO - KFUPM/Vertical Lockup, drawn white) on the brand's deep teal, and the
// end towers carry the favicon mark (LOGO - KFUPM/Favicon). The files sit in public/media/brand.
// Detailed 3D landmark parts (feature 17). Owner: landmark parts (src/three/parts).
import { CanvasTexture, SRGBColorSpace } from "three";

export const brandFiles = {
  lockup: "/media/brand/kfupm-full-lockup-white.png",
  mark: "/media/brand/kfupm-favicon.png",
};

const brandDeep = "#0b3d42";

/** Loads one brand file and hands it over once it can be drawn. */
export function loadBrandImage(src: string, onLoad: (image: HTMLImageElement) => void) {
  const image = new Image();
  image.onload = () => onLoad(image);
  image.src = src;
}

/** A screen face (16:9) with the KFUPM lockup centered on deep teal. */
export function makeLogoScreenTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const context = canvas.getContext("2d");
  if (!context) return texture;
  context.fillStyle = brandDeep;
  context.fillRect(0, 0, canvas.width, canvas.height);
  loadBrandImage(brandFiles.lockup, (image) => {
    const scale = Math.min(
      (canvas.width * 0.82) / image.width,
      (canvas.height * 0.6) / image.height,
    );
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(
      image,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    );
    texture.needsUpdate = true;
  });
  return texture;
}

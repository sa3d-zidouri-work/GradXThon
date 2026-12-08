// Turns the picture a graduate takes or picks into a phone-sized JPEG (longest side 1600 px),
// upright as the camera held it, so snapshots stay light on the device and quick to frame.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).

const longestSide = 1600;
const quality = 0.86;

/** The scale that fits a picture inside the longest side, never enlarging it. */
export function shrinkScale(width: number, height: number, limit = longestSide): number {
  return Math.min(1, limit / Math.max(width, height));
}

export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = shrinkScale(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/jpeg",
      quality,
    ),
  );
}

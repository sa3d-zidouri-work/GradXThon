// Opens pictures for the face model: a served photo by its address, or a photo picked on the
// device, scaled down so big phone photos stay quick and light. Nothing is uploaded.
// Feature: find all your photos. Owner: stream 11 (find my photos).

/** Longest side, in pixels, a picked photo keeps; faces stay sharp and memory stays low. */
const LONGEST_SIDE = 1600;

export function loadPicture(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not open ${src}`));
    image.src = src;
  });
}

/** A picked photo as a scaled canvas, plus a small preview address for showing it. */
export async function pictureFromFile(
  file: File,
): Promise<{ canvas: HTMLCanvasElement; previewUrl: string }> {
  const fileUrl = URL.createObjectURL(file);
  try {
    const image = await loadPicture(fileUrl);
    const scale = Math.min(1, LONGEST_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { canvas, previewUrl: canvas.toDataURL("image/jpeg", 0.85) };
  } finally {
    URL.revokeObjectURL(fileUrl);
  }
}

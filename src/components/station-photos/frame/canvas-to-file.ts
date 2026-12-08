// Turns a drawn frame into a JPEG file, the format every share sheet and gallery accepts, then
// empties the canvas so a phone gets its memory back at once. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).

export function canvasToFile(canvas: HTMLCanvasElement, name: string): Promise<File> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        releaseCanvas(canvas);
        if (blob) resolve(new File([blob], name, { type: "image/jpeg" }));
        else reject(new Error("No picture"));
      },
      "image/jpeg",
      0.92,
    ),
  );
}

/** Safari holds a canvas's memory until it shrinks; a finished canvas goes to zero size. */
export function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0;
  canvas.height = 0;
}

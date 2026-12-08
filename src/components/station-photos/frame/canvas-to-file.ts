// Turns a drawn frame into a JPEG file, the format every share sheet and gallery accepts.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).

export function canvasToFile(canvas: HTMLCanvasElement, name: string): Promise<File> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(new File([blob], name, { type: "image/jpeg" }))
          : reject(new Error("No picture")),
      "image/jpeg",
      0.92,
    ),
  );
}

// Shares "my journey in pictures": draws every station's tile into one story picture with the
// graduate's name, college and count, then hands it to the share sheet (or saves it). Photos
// are opened one at a time and made tile-sized, so a phone never holds eleven full pictures.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { StationView } from "@/contracts/engine";
import type { MySnapshot } from "@/station-photos/types";
import { shrinkScale } from "@/station-photos/shrink-photo";
import { canvasToFile, releaseCanvas } from "./frame/canvas-to-file";
import { drawCollage, type CollageContent } from "./frame/draw-collage";
import { readFrameLook } from "./frame/frame-look";
import { shareSnapshot } from "./share-snapshot";

export interface CollageWords {
  heading: string;
  personName: string;
  collegeName: string;
  collegeColor: string;
  countLine: string;
  hashtags: string;
  direction: "rtl" | "ltr";
  shareText: string;
}

export async function shareJourneyCollage(
  stations: Pick<StationView, "id" | "order" | "title">[],
  snapshots: MySnapshot[],
  words: CollageWords,
) {
  const byStation = new Map(snapshots.map((snapshot) => [snapshot.stationId, snapshot]));
  const look = await readFrameLook();
  const tiles: (CollageContent["tiles"][number] & { photo: HTMLCanvasElement | null })[] = [];
  for (const station of stations) {
    const snapshot = byStation.get(station.id);
    tiles.push({
      order: station.order,
      title: station.title,
      photo: snapshot?.photo ? await tilePicture(snapshot.photo) : null,
      isTaken: Boolean(snapshot),
    });
  }
  const { shareText, ...rest } = words;
  const content: CollageContent = { ...rest, tiles };
  const canvas = drawCollage(content, look);
  for (const tile of tiles) if (tile.photo) releaseCanvas(tile.photo);
  return shareSnapshot(await canvasToFile(canvas, "my-graduation-journey.jpg"), shareText);
}

/** Tiles are about 300 px wide; 600 px keeps them sharp. */
const tileSide = 600;

/** Opens one photo, copies it at tile size, and frees the full-size picture at once. */
async function tilePicture(photo: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(photo);
  const scale = shrinkScale(bitmap.width, bitmap.height, tileSide);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

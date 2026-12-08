// Shares "my journey in pictures": draws every station's tile into one story picture with the
// graduate's name, college and count, then hands it to the share sheet (or saves it).
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { StationView } from "@/contracts/engine";
import type { MySnapshot } from "@/station-photos/types";
import { canvasToFile } from "./frame/canvas-to-file";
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
  const [look, tiles] = await Promise.all([
    readFrameLook(),
    Promise.all(
      stations.map(async (station) => {
        const snapshot = byStation.get(station.id);
        return {
          order: station.order,
          title: station.title,
          photo: snapshot?.photo ? await createImageBitmap(snapshot.photo) : null,
          isTaken: Boolean(snapshot),
        };
      }),
    ),
  ]);
  const { shareText, ...rest } = words;
  const content: CollageContent = { ...rest, tiles };
  const canvas = drawCollage(content, look);
  for (const tile of tiles) tile.photo?.close();
  return shareSnapshot(await canvasToFile(canvas, "my-graduation-journey.jpg"), shareText);
}

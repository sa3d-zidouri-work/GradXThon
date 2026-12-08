// The sample class wall: snapshots of fictional graduates (public/wall/sample/wall.json), each
// timed a few hours after its station opens, so the time machine shows the wall filling up.
// The posters are sample graduates from data/graduates.json; the pictures are the photo
// finder's sample album of fictional graduates (public/photos/sample). Nothing is sent anywhere.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { z } from "zod";
import type { StationOpenings, WallPost, WallSource } from "./types";

const HOUR = 3_600_000;
const wallFile = "/wall/sample/wall.json";
export const pictureFolder = "/photos/sample";

const sampleWallFile = z.object({
  sample: z.literal(true),
  posts: z.array(
    z.object({
      id: z.string(),
      stationId: z.string(),
      studentId: z.string(),
      hoursAfterOpen: z.number().nonnegative(),
      photo: z.string().nullable(),
      caption: z.object({ ar: z.string(), en: z.string() }),
      cheers: z.number().int().nonnegative(),
    }),
  ),
});

export type SampleWallFile = z.infer<typeof sampleWallFile>;

/** The file's posts as wall posts; a post for a station the journey lacks is left out. */
export function postsFromSampleFile(file: SampleWallFile, openings: StationOpenings): WallPost[] {
  return file.posts.flatMap((post) => {
    const opensAt = openings[post.stationId];
    if (opensAt === undefined) return [];
    return {
      id: post.id,
      stationId: post.stationId,
      studentId: post.studentId,
      postedAt: opensAt + post.hoursAfterOpen * HOUR,
      photoUrl: post.photo && `${pictureFolder}/${post.photo}`,
      caption: post.caption,
      cheers: post.cheers,
      isMine: false,
    };
  });
}

export const sampleWall: WallSource = {
  async loadPosts(openings) {
    const response = await fetch(wallFile);
    if (!response.ok) throw new Error(`Sample wall: ${response.status}`);
    return postsFromSampleFile(sampleWallFile.parse(await response.json()), openings);
  },
};

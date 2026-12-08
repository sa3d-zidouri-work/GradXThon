// The list of an album before it is indexed: its photos with captions, and the cast, one
// reference photo per graduate for the organizer's one-shot sort. The sample album's list
// lives in public/photos/sample/album.json. Feature: find all your photos.
// Owner: stream 11 (find my photos).
import { z } from "zod";

export const albumManifestSchema = z.object({
  title: z.string(),
  /** Shown with the album, such as "صور مولدة لأشخاص غير حقيقيين". */
  note: z.string(),
  photos: z.array(z.object({ id: z.string().min(1), src: z.string().min(1), caption: z.string() })),
  /** One reference photo per graduate, by the graduate's student number. */
  cast: z.array(z.object({ studentId: z.string().min(1), src: z.string().min(1) })),
  /** The album's words in English: its title, its note and each caption by photo id. */
  english: z
    .object({ title: z.string(), note: z.string(), captions: z.record(z.string(), z.string()) })
    .optional(),
});

export type AlbumManifest = z.infer<typeof albumManifestSchema>;
export type CastMember = AlbumManifest["cast"][number];

export function readAlbumManifest(raw: unknown): AlbumManifest {
  return albumManifestSchema.parse(raw);
}

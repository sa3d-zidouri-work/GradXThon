# Station snapshots and the class wall

Every station ends with a snapshot. Once a graduate reaches a station (today's station, or
any station already open or done), they take a photo, choose one, or keep the station's stamp
alone. The app frames it in KFUPM colors with the station's name, number and the graduate's
name and college, and shares it to Instagram, Snapchat, WhatsApp or X. Classmates' snapshots
meet on the class wall, with the station trending now. At the end of the journey, "my journey
in pictures" holds a tile for every station and shares the whole journey as one picture.

## Where it lives

| Part                                     | Code                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| When a snapshot opens, hashtags          | `src/station-photos/snapshot-rules.ts`                                            |
| Wall at a moment, counts, trending now   | `src/station-photos/wall-feed.ts`                                                 |
| Where wall posts come from (one switch)  | `src/station-photos/wall-source.ts`                                               |
| Sample wall (fictional graduates)        | `src/station-photos/sample-wall.ts`, `public/wall/sample/wall.json`               |
| Snapshots kept on the device (IndexedDB) | `src/station-photos/photo-store.ts`, `snapshot-library.ts`                        |
| The frame and the journey picture        | `src/components/station-photos/frame/`                                            |
| Station card step, wall, album           | `src/components/station-photos/` (`StationSnapshot`, `ClassWall`, `JourneyAlbum`) |
| Texts in Arabic and English              | `src/i18n/messages/share-photos.ts`                                               |
| Tests                                    | `tests/share/station-snapshot-*.test.ts`, `tests/e2e/station-snapshots.spec.ts`   |

## Privacy

- The photo is made smaller on the phone and kept in the browser's IndexedDB. Nothing is
  uploaded.
- It leaves the device only when the graduate presses Share or Save.
- "Show it on the class wall" is off until the graduate turns it on. With the sample wall, the
  post shows on this device only.
- "Stamp only" lets a graduate share the station without a photo.

## The sample wall

`public/wall/sample/wall.json` holds 26 posts across all 11 stations. Posters are sample
graduates from `data/graduates.json`; pictures come from the photo finder's sample album of
fictional graduates made with AI (`public/photos/sample`). Each post is timed `hoursAfterOpen` after its station opens, so
the wall follows the time machine: empty before the first station opens, full on ceremony
night. The wall says on screen that these are sample snapshots of fictional graduates.

## Going live

Write a `WallSource` (see `src/station-photos/types.ts`) that reads the university's storage and
export it from `wall-source.ts`. Nothing else changes. A table that fits:

| Column     | Type        | Notes                               |
| ---------- | ----------- | ----------------------------------- |
| id         | uuid        |                                     |
| station_id | text        | an id from `data/stations.json`     |
| student_id | text        | the poster, from the student portal |
| posted_at  | timestamptz |                                     |
| photo_path | text, null  | a storage path; null for stamp only |
| caption    | text        |                                     |
| cheers     | int         |                                     |

Publishing then needs one more step on the station card: when "Show it on the class wall" is
turned on, upload the snapshot and insert the row (only for signed-in graduates, with the
university's moderation).

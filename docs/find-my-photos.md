# Find all your photos (صوري)

After the ceremony, a graduate gives one selfie and sees every photo of the night they are in,
gathered in one place. The organizer gives the night's photos and one photo per graduate, and
every graduate gets an album. Both run as working pages in the prototype:

- `/photos`: the graduate's page (consent, selfie, search, gallery, "ليست أنا").
- `/photos/organizer`: the organizer's page (index the photos, one photo per graduate, albums).

## How it works

```text
ORGANIZER (once, after the night)               GRADUATE (any time, on the phone)
event photos ──> find every face ──> index      selfie ──> one fingerprint
   (box + 128-number fingerprint per face)                    │
                         │                                    ▼
                         └──────────────> compare ──> photos with a face closer than 0.45
```

1. **Index once.** The organizer page finds every face in every photo and keeps, per face, its
   box and a fingerprint: 128 numbers from the face model. Faces of one person give
   fingerprints that lie close together. The index is a small JSON file
   (`public/photos/sample/index.json`).
2. **One shot.** The graduate's phone reads one selfie, keeps the biggest face, and compares its
   fingerprint with every face in the index. A face closer than 0.45 is the same person
   (`src/photos/face-distance.ts`). The phone scans no photos, so the search is instant.
3. **The organizer's sort.** With one photo per graduate, every face goes to its nearest
   graduate, but only when it is inside the line and clearly nearer one graduate than the
   next (`src/photos/sort-into-albums.ts`). Guests, families and unsure faces stay unnamed.

## Privacy by design

- Opt-in first. Nothing reads a face before the graduate agrees.
- On the device. The face model runs in the browser (face-api, MIT license, about 7 MB of
  models loaded only on this page). The selfie and its fingerprint never leave the phone and
  are forgotten when the page closes or on "امسح كل شيء".
- Nobody else is named. Only the graduate's own matches are shown; faces that match no
  graduate are never labelled.
- Wrong matches are one tap away: "ليست أنا" removes a photo from your album.
- No real faces in the repository. The sample album shows fictional graduates made with AI,
  and the page says so.

## For the real ceremony

- The index sits on the university's server, not in a public file. The phone sends only the
  fingerprint (never the selfie), after the graduate signs in, and gets back the photo ids.
- Face data is treated as sensitive personal data under Saudi Arabia's Personal Data
  Protection Law: written consent, a stated purpose, deletion on request and after a set
  time.
- A live selfie check (blink or turn) stops someone searching with another person's photo.

## Code map

| Part                         | File                                            |
| ---------------------------- | ----------------------------------------------- |
| Index shape and checks       | `src/photos/photo-index.ts`                     |
| Distance and match line      | `src/photos/face-distance.ts`                   |
| Graduate's one-shot search   | `src/photos/find-my-photos.ts`                  |
| Organizer's one-shot sort    | `src/photos/sort-into-albums.ts`                |
| Selfie check (biggest face)  | `src/photos/selfie-face.ts`                     |
| Face model in the browser    | `src/components/photos/face-model.ts`           |
| Graduate page                | `src/components/photos/MyPhotos.tsx`            |
| Organizer page               | `src/components/photos/OrganizerView.tsx`       |
| Tests (made-up fingerprints) | `tests/photos/`                                 |
| Sample album tools           | `scripts/photos/` (cut sheets, build the index) |

The matching logic has no React and no browser code, and its tests use made-up fingerprints,
so they run in milliseconds without any face.

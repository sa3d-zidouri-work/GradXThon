// Tests for the organizer's one-shot sort and the selfie check, with made-up fingerprints.
// Owner: stream 11 (find my photos).
import { describe, expect, it } from "vitest";
import { pickSelfieFace } from "@/photos/selfie-face";
import { nameFace, sortIntoAlbums } from "@/photos/sort-into-albums";
import { albumOf, anotherShotOf, faceOf, fakePerson, photoWith } from "./fake-faces";

const rahaf = fakePerson(1);
const abdullah = fakePerson(2);
const turki = fakePerson(6);
const guest = fakePerson(3);

const references = [
  { graduateId: "rahaf", fingerprint: rahaf },
  { graduateId: "abdullah", fingerprint: abdullah },
  { graduateId: "turki", fingerprint: turki },
];

const album = albumOf([
  photoWith("gate", [anotherShotOf(abdullah, 10), anotherShotOf(guest, 11)]),
  photoWith("selfie", [anotherShotOf(rahaf, 20)]),
  photoWith("field", [anotherShotOf(abdullah, 30), anotherShotOf(turki, 31)]),
  photoWith("stands", [anotherShotOf(guest, 40), fakePerson(41)]),
]);

describe("sortIntoAlbums", () => {
  const sorted = sortIntoAlbums(references, album);
  const albumOfGraduate = (id: string) =>
    sorted.albums.find((entry) => entry.graduateId === id)!.matches.map((match) => match.photo.id);

  it("gives each graduate exactly the photos they are in", () => {
    expect(albumOfGraduate("rahaf")).toEqual(["selfie"]);
    expect(albumOfGraduate("abdullah").sort()).toEqual(["field", "gate"]);
    expect(albumOfGraduate("turki")).toEqual(["field"]);
  });

  it("never names guests", () => {
    expect(sorted.unknownFaces).toBe(3);
  });

  it("keeps an album for every graduate, even an empty one", () => {
    const empty = sortIntoAlbums(
      [...references, { graduateId: "nobody", fingerprint: fakePerson(9) }],
      album,
    );
    expect(empty.albums.map((entry) => entry.graduateId)).toContain("nobody");
  });

  it("lists a graduate once per photo even if two faces look like them", () => {
    const twice = albumOf([
      photoWith("mirror", [anotherShotOf(rahaf, 60), anotherShotOf(rahaf, 61)]),
    ]);
    const result = sortIntoAlbums(references, twice);
    expect(result.albums[0].matches).toHaveLength(1);
  });
});

describe("nameFace", () => {
  it("leaves a face between two look-alikes unnamed", () => {
    const sibling = anotherShotOf(rahaf, 70);
    const halfway = rahaf.map((value, i) => (value + sibling[i]) / 2);
    const face = faceOf(halfway);
    const verdict = nameFace(face, [
      { graduateId: "rahaf", fingerprint: rahaf },
      { graduateId: "sister", fingerprint: sibling },
    ]);
    expect(verdict.kind).toBe("unsure");
  });
});

describe("pickSelfieFace", () => {
  const near = { ...faceOf(rahaf), box: { x: 0.3, y: 0.2, width: 0.4, height: 0.5 } };
  const far = { ...faceOf(guest), box: { x: 0.8, y: 0.1, width: 0.05, height: 0.07 } };

  it("takes the biggest face", () => {
    expect(pickSelfieFace([far, near])).toEqual({ ok: true, face: near });
  });

  it("explains when there is no usable face", () => {
    expect(pickSelfieFace([])).toEqual({ ok: false, reason: "no-face" });
    expect(pickSelfieFace([far])).toEqual({ ok: false, reason: "face-too-small" });
  });
});

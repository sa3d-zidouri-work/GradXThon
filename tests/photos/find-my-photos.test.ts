// Tests for the graduate's one-shot search, with made-up fingerprints (no real faces).
// Owner: stream 11 (find my photos).
import { describe, expect, it } from "vitest";
import { fingerprintDistance, isSamePerson, matchStrength } from "@/photos/face-distance";
import { findMyPhotos } from "@/photos/find-my-photos";
import { albumOf, anotherShotOf, fakePerson, photoWith } from "./fake-faces";

const rahaf = fakePerson(1);
const abdullah = fakePerson(2);
const guest = fakePerson(3);

const album = albumOf([
  photoWith("gate", [anotherShotOf(abdullah, 10), anotherShotOf(guest, 11)]),
  photoWith("selfie", [anotherShotOf(rahaf, 20)]),
  photoWith("field", [anotherShotOf(abdullah, 30), anotherShotOf(rahaf, 31, 0.03)]),
  photoWith("stands", [anotherShotOf(guest, 40)]),
  photoWith("empty", []),
]);

describe("fingerprint distance", () => {
  it("is zero for the same fingerprint and symmetric", () => {
    expect(fingerprintDistance(rahaf, rahaf)).toBe(0);
    expect(fingerprintDistance(rahaf, guest)).toBeCloseTo(fingerprintDistance(guest, rahaf));
  });

  it("keeps two shots of one person inside the same-person line and strangers outside", () => {
    expect(isSamePerson(fingerprintDistance(rahaf, anotherShotOf(rahaf, 99)))).toBe(true);
    expect(isSamePerson(fingerprintDistance(rahaf, abdullah))).toBe(false);
  });

  it("refuses fingerprints of different lengths", () => {
    expect(() => fingerprintDistance([1, 2], [1, 2, 3])).toThrow();
  });

  it("calls close matches sure and borderline ones likely", () => {
    expect(matchStrength(0.2)).toBe("sure");
    expect(matchStrength(0.45)).toBe("likely");
  });
});

describe("findMyPhotos", () => {
  it("finds every photo with you and none without you", () => {
    const ids = findMyPhotos([anotherShotOf(rahaf, 7)], album).map((match) => match.photo.id);
    expect(ids.sort()).toEqual(["field", "selfie"]);
  });

  it("puts the surest photo first", () => {
    const matches = findMyPhotos([rahaf], album);
    expect(matches[0].photo.id).toBe("selfie");
    expect(matches[0].distance).toBeLessThan(matches[1].distance);
  });

  it("points at your face, not the other face in a group photo", () => {
    const field = findMyPhotos([abdullah], album).find((match) => match.photo.id === "field");
    expect(field?.face.fingerprint).toBe(album.photos[2].faces[0].fingerprint);
  });

  it("leaves out photos marked as not me", () => {
    const ids = findMyPhotos([rahaf], album, { hiddenPhotoIds: new Set(["field"]) }).map(
      (match) => match.photo.id,
    );
    expect(ids).toEqual(["selfie"]);
  });

  it("finds nothing for a stranger or without a selfie", () => {
    expect(findMyPhotos([fakePerson(4)], album)).toEqual([]);
    expect(findMyPhotos([], album)).toEqual([]);
  });

  it("uses a confirmed photo as a second reference", () => {
    const blurred = anotherShotOf(rahaf, 50, 0.06);
    const blurredAlbum = albumOf([photoWith("blurred", [blurred])]);
    const second = anotherShotOf(blurred, 51, 0.005);
    expect(findMyPhotos([fakePerson(5), second], blurredAlbum)).toHaveLength(1);
  });
});

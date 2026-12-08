// A station's snapshot opens once the graduate reaches it, hashtags come from station titles
// in both languages, photos shrink without growing, and the frame crops photos without
// stretching them. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { coverCrop, frameLayouts } from "@/components/station-photos/frame/frame-layout";
import { isSnapshotOpen, stationHashtag } from "@/station-photos/snapshot-rules";
import { shrinkScale } from "@/station-photos/shrink-photo";

describe("when a snapshot opens", () => {
  it("opens on today's station and on stations open or done", () => {
    expect(isSnapshotOpen({ status: "upcoming", isToday: true })).toBe(true);
    expect(isSnapshotOpen({ status: "open", isToday: false })).toBe(true);
    expect(isSnapshotOpen({ status: "done", isToday: false })).toBe(true);
    expect(isSnapshotOpen({ status: "upcoming", isToday: false })).toBe(false);
  });
});

describe("station hashtags", () => {
  it.each([
    ["استلام الزي", "ar", "#استلام_الزي"],
    ["الطريق إلى البوابة", "ar", "#الطريق_إلى_البوابة"],
    ["Gown pickup", "en", "#GownPickup"],
    ["The way to the gate", "en", "#TheWayToTheGate"],
    ["Seating (by college)", "en", "#SeatingByCollege"],
  ] as const)("%s in %s is %s", (title, language, hashtag) => {
    expect(stationHashtag(title, language)).toBe(hashtag);
  });
});

describe("photo size", () => {
  it("shrinks the longest side to 1600 and never enlarges", () => {
    expect(shrinkScale(4000, 3000)).toBeCloseTo(0.4);
    expect(shrinkScale(3000, 4000)).toBeCloseTo(0.4);
    expect(shrinkScale(800, 600)).toBe(1);
  });
});

describe("frame crop", () => {
  const { photo } = frameLayouts.post;

  it("fills the photo box with the picture's own shape", () => {
    const crop = coverCrop(4000, 3000, photo);
    expect(crop.width / crop.height).toBeCloseTo(photo.width / photo.height);
    expect(crop.x).toBeGreaterThanOrEqual(0);
    expect(crop.x + crop.width).toBeLessThanOrEqual(4000);
  });

  it("keeps a tall selfie's upper part, where the face is", () => {
    const crop = coverCrop(1000, 2000, photo);
    expect(crop.x).toBe(0);
    expect(crop.y).toBeGreaterThan(0);
    expect(crop.y + crop.height / 2).toBeLessThan(1000);
  });

  it("keeps every line inside the frame", () => {
    for (const layout of Object.values(frameLayouts)) {
      expect(layout.photo.y + layout.photo.height).toBeLessThan(layout.lines.stationOf);
      expect(layout.hashtagsY).toBeLessThan(layout.height);
    }
  });
});

// Tests for when chapters play and how they fold away (features 33 and 34), and for
// data/chapters.json itself: every station has a chapter, and a new clip only needs its paths
// in the JSON.
// Owner: stream 8 (chapters and card objects).
import { describe, expect, it } from "vitest";
import chaptersJson from "../../data/chapters.json";
import stationsJson from "../../data/stations.json";
import {
  filmTimeLimitMs,
  shownSeconds,
  findChapter,
  initialChapterMode,
  planBandChange,
  planOpening,
} from "@/components/chapters/chapter-plan";
import { chaptersFileSchema } from "@/contracts/data-files";

const chapters = chaptersFileSchema.parse(chaptersJson);
const stationIds = stationsJson.stations.map((station) => station.id);
const opening = chapters.opening;
const openingWithClip = { ...opening, video: "/media/chapters/opening.mp4" };

describe("data/chapters.json", () => {
  it("has exactly one chapter for every station, and none for unknown stations", () => {
    const chapterIds = chapters.chapters.map((chapter) => chapter.stationId);
    expect([...chapterIds].sort()).toEqual([...stationIds].sort());
  });

  it("gives every chapter a caption and a length Higgsfield can make (3 to 15 s)", () => {
    for (const chapter of [opening, ...chapters.chapters]) {
      expect(chapter.caption.trim()).not.toBe("");
      expect(chapter.durationSeconds).toBeGreaterThanOrEqual(3);
      expect(chapter.durationSeconds).toBeLessThanOrEqual(15);
    }
  });

  it("points clips and posters at /media/chapters/ when they are set", () => {
    for (const chapter of [opening, ...chapters.chapters]) {
      for (const path of [chapter.video, chapter.poster]) {
        if (path !== null) expect(path).toMatch(/^\/media\/chapters\//);
      }
    }
  });
});

describe("findChapter", () => {
  it("finds a station's chapter by its id", () => {
    expect(findChapter(chapters, "gown-pickup")?.stationId).toBe("gown-pickup");
  });

  it("returns null for a station without a chapter", () => {
    expect(findChapter(chapters, "no-such-station")).toBeNull();
  });
});

describe("initialChapterMode", () => {
  it("plays a chapter the first time", () => {
    expect(initialChapterMode({ hasSeen: false, mayAutoplay: true })).toBe("playing");
  });

  it("rests behind the replay button once seen", () => {
    expect(initialChapterMode({ hasSeen: true, mayAutoplay: true })).toBe("resting");
  });

  it("never starts by itself with reduced motion or data saver", () => {
    expect(initialChapterMode({ hasSeen: false, mayAutoplay: false })).toBe("resting");
  });
});

describe("planOpening", () => {
  const firstVisit = { hasSeen: false, mayAutoplay: true };

  it("hands off to the live 3D on devices with WebGL", () => {
    expect(planOpening(opening, { ...firstVisit, tier: "full" })).toBe("film-then-live");
    expect(planOpening(opening, { ...firstVisit, tier: "lite" })).toBe("film-then-live");
  });

  it("plays the clip alone without WebGL, and skips when there is no clip either", () => {
    expect(planOpening(openingWithClip, { ...firstVisit, tier: "flat" })).toBe("film-only");
    expect(planOpening({ ...opening, video: null }, { ...firstVisit, tier: "flat" })).toBe("skip");
  });

  it("plays only once, and never by itself with reduced motion or data saver", () => {
    expect(planOpening(opening, { hasSeen: true, mayAutoplay: true, tier: "full" })).toBe("skip");
    expect(planOpening(opening, { hasSeen: false, mayAutoplay: false, tier: "full" })).toBe("skip");
  });
});

describe("filmTimeLimitMs", () => {
  it("waits a few seconds past the clip's length before moving on", () => {
    expect(filmTimeLimitMs({ ...opening, durationSeconds: 6 })).toBe(10_000);
  });
});

describe("planBandChange", () => {
  it("glides the film into its chip while the reader can see the band's top", () => {
    expect(planBandChange({ bandTop: 0, isCalm: false })).toBe("glide");
    expect(planBandChange({ bandTop: 480, isCalm: false })).toBe("glide");
  });

  it("holds the page still once the reader has scrolled past the band's top", () => {
    expect(planBandChange({ bandTop: -1, isCalm: false })).toBe("hold-page");
    expect(planBandChange({ bandTop: -600, isCalm: true })).toBe("hold-page");
  });

  it("changes at once, without a glide, with reduced motion or easy-read", () => {
    expect(planBandChange({ bandTop: 120, isCalm: true })).toBe("instant");
  });
});

describe("shownSeconds", () => {
  it("shows a station chapter faster than it was recorded", () => {
    expect(shownSeconds({ ...opening, durationSeconds: 6 })).toBe(4);
  });
});

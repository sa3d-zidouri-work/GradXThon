// The sample class wall file is sound: every post names a real station and a sample graduate,
// its picture exists, and posts are timed from their station's opening.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import {
  pictureFolder,
  postsFromSampleFile,
  type SampleWallFile,
} from "@/station-photos/sample-wall";

const file = JSON.parse(
  readFileSync(join(process.cwd(), "public/wall/sample/wall.json"), "utf8"),
) as SampleWallFile;
const pictures = join(process.cwd(), "public", pictureFolder);
const data = getJourneyData();
const openings = Object.fromEntries(data.stations.map((station) => [station.id, station.opensAt]));

describe("sample class wall", () => {
  it("is marked as sample", () => {
    expect(file.sample).toBe(true);
  });

  it("names real stations and sample graduates, with unique ids", () => {
    const studentIds = new Set(data.graduates.map((graduate) => graduate.studentId));
    for (const post of file.posts) {
      expect(openings[post.stationId], post.id).toBeDefined();
      expect(studentIds.has(post.studentId), post.id).toBe(true);
    }
    expect(new Set(file.posts.map((post) => post.id)).size).toBe(file.posts.length);
  });

  it("has every picture it names, and words in Arabic and English", () => {
    for (const post of file.posts) {
      if (post.photo) expect(existsSync(join(pictures, post.photo)), post.photo).toBe(true);
      expect(post.caption.ar && post.caption.en, post.id).toBeTruthy();
    }
  });

  it("gives every station at least one post", () => {
    const stationsWithPosts = new Set(file.posts.map((post) => post.stationId));
    expect(data.stations.filter((station) => !stationsWithPosts.has(station.id))).toEqual([]);
  });

  it("times each post from its station's opening and skips unknown stations", () => {
    const posts = postsFromSampleFile(
      {
        sample: true,
        posts: [
          { ...file.posts[0], hoursAfterOpen: 2 },
          { ...file.posts[0], id: "x", stationId: "nowhere" },
        ],
      },
      openings,
    );
    expect(posts).toHaveLength(1);
    expect(posts[0].postedAt).toBe(openings[file.posts[0].stationId] + 2 * 3_600_000);
    expect(posts[0].isMine).toBe(false);
  });
});

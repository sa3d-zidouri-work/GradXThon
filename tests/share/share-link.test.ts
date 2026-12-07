// The journey link carries a profile from a desktop to a phone and to the family page, and
// refuses anything that is not a real graduate in the data. Features 25 and 47.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { journeyLinkQuery, readJourneyLink } from "@/components/share/share-link";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData();
const read = (query: string) => readJourneyLink(new URLSearchParams(query), data);

describe("journey link", () => {
  it("round-trips every sample graduate", () => {
    for (const graduate of data.graduates) {
      const profile = profileFromGraduate(graduate);
      expect(read(journeyLinkQuery({ profile }))?.profile).toEqual(profile);
    }
  });

  it("round-trips a typed profile with the time machine and the open station", () => {
    const link = {
      profile: {
        gender: "female" as const,
        collegeCode: "CCM",
        degree: "master" as const,
        name: "سارة",
      },
      simulatedNow: data.meta.ceremonyStartsAt,
      stationId: "procession",
    };
    expect(read(journeyLinkQuery(link))).toEqual(link);
  });

  it("stays short and readable", () => {
    const query = journeyLinkQuery({
      profile: { gender: "male", collegeCode: "KBS", degree: "bachelor" },
    });
    expect(query).toBe("g=male&c=KBS&d=bachelor");
  });

  it("refuses an unknown college, gender or degree", () => {
    expect(read("g=male&c=XYZ&d=bachelor")).toBeNull();
    expect(read("g=other&c=KBS&d=bachelor")).toBeNull();
    expect(read("g=male&c=KBS&d=diploma")).toBeNull();
    expect(read("")).toBeNull();
  });

  it("drops an unknown station and a broken time", () => {
    const link = read("g=male&c=KBS&d=bachelor&s=nowhere&at=soon");
    expect(link?.stationId).toBeUndefined();
    expect(link?.simulatedNow).toBeUndefined();
  });

  it("trusts the data over the link for a known graduate", () => {
    const graduate = data.graduates[0];
    const link = read(`g=male&c=KBS&d=phd&id=${graduate.id}`);
    expect(link?.profile).toEqual(profileFromGraduate(graduate));
  });

  it("carries English, and leaves Arabic (the default) out of the link", () => {
    const profile = { gender: "female" as const, collegeCode: "KBS", degree: "master" as const };
    expect(read(journeyLinkQuery({ profile, language: "en" }))?.language).toBe("en");
    expect(journeyLinkQuery({ profile, language: "ar" })).not.toContain("l=");
  });
});

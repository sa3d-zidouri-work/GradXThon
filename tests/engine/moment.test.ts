// Your moment on stage, for all 151 mock graduates and for typed profiles. Feature 14.
import { describe, expect, it } from "vitest";
import type { JourneyData } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import {
  findPlaceInLine,
  getCollegeMoment,
  getProcessionLineUp,
  getStageCrossingAt,
  getYourMoment,
} from "@/engine";

const data = getJourneyData();

describe("your moment for every mock graduate", () => {
  it.each(data.graduates.map((graduate) => [graduate.id, graduate] as const))(
    "%s crosses the stage at their own place in the line",
    (_id, graduate) => {
      const moment = getYourMoment(data, graduate)!;
      const place = findPlaceInLine(data, graduate)!;
      expect(moment.positionInLine).toBe(place.position);
      expect(moment.startsAt).toBe(getStageCrossingAt(data, place.position));
      expect(moment.startsAt).toBeGreaterThan(data.meta.ceremonyStartsAt);
      expect(moment.isEstimate).toBe(true);
    },
  );

  it("has no moment without a graduate", () => {
    expect(getYourMoment(data, null)).toBeNull();
  });

  it("follows procession.json: half the seconds per graduate brings the moment earlier", () => {
    const faster: JourneyData = {
      ...data,
      procession: {
        ...data.procession,
        paceSecondsPerGraduate: data.procession.paceSecondsPerGraduate / 2,
      },
    };
    const graduate = data.graduates.find((candidate) => candidate.gender === "female")!;
    const usual = getYourMoment(data, graduate)!;
    const quick = getYourMoment(faster, graduate)!;
    expect(quick.positionInLine).toBe(usual.positionInLine);
    expect(quick.startsAt).toBeLessThan(usual.startsAt);
  });
});

describe("college moment for a typed profile", () => {
  const lineUp = getProcessionLineUp(data);

  it("starts the men's procession with the first college in the march", () => {
    const firstCollege = lineUp[0].collegeCode;
    const moment = getCollegeMoment(data, {
      gender: "male",
      collegeCode: firstCollege,
      degree: "master",
    });
    expect(moment).toMatchObject({ positionInLine: 0, isEstimate: true });
  });

  it("puts women with graduate degrees in the graduate-studies group", () => {
    const moment = getCollegeMoment(data, { gender: "female", collegeCode: "CCM", degree: "phd" })!;
    expect(lineUp[moment.positionInLine]).toMatchObject({
      groupId: "women-graduate",
      collegeCode: "CCM",
    });
  });

  it("comes no later than any known graduate of that college and group", () => {
    for (const graduate of data.graduates) {
      const college = getCollegeMoment(data, {
        gender: graduate.gender,
        collegeCode: graduate.collegeCode,
        degree: graduate.degree,
      })!;
      expect(college.startsAt).toBeLessThanOrEqual(getYourMoment(data, graduate)!.startsAt);
    }
  });

  it("has no moment for a college that is not in the line", () => {
    expect(
      getCollegeMoment(data, { gender: "male", collegeCode: "XYZ", degree: "bachelor" }),
    ).toBeNull();
  });
});

// The live family companion: hidden outside ceremony night, one stage at a time through the
// night, the camera alert two minutes before the turn, and a college-wide turn for links
// with no graduate record. Checked on all the sample graduates.
import { describe, expect, it } from "vitest";
import {
  GET_READY_SECONDS,
  getFamilyCompanion,
  getFamilyTurn,
} from "@/components/share/family-companion";
import { companionWords, minutesAndSeconds } from "@/components/share/family-companion-text";
import { isPreviewOver, previewMoment } from "@/components/share/night-preview";
import { getJourneyData } from "@/data";
import { getCeremonyNight, getYourMoment, profileFromGraduate } from "@/engine";

const data = getJourneyData();
const night = getCeremonyNight(data);
const graduate = data.graduates[0];
const profile = profileFromGraduate(graduate);
const turn = getFamilyTurn(data, profile, graduate)!;
const second = 1000;
const minute = 60 * second;
const stageAt = (now: number) => getFamilyCompanion(data, profile, graduate, now)?.stage;

describe("getFamilyCompanion", () => {
  it("is off before the gates open and after the transfer home", () => {
    expect(stageAt(night.gatesOpenAt - minute)).toBeUndefined();
    expect(stageAt(night.transferEndsAt + minute)).toBeUndefined();
  });

  it("walks through the night in order", () => {
    expect(stageAt(night.gatesOpenAt + minute)).toBe("gathering");
    expect(stageAt(night.lastArrivalsAt + minute)).toBe("seated");
    expect(stageAt(night.startsAt + minute)).toBe("speeches");
    expect(stageAt(night.endsAt + minute)).toBe("exit");
  });

  it("alerts every sample graduate's family two minutes before their turn", () => {
    for (const each of data.graduates) {
      const eachProfile = profileFromGraduate(each);
      const eachTurn = getFamilyTurn(data, eachProfile, each)!;
      const at = (now: number) => getFamilyCompanion(data, eachProfile, each, now)?.stage;
      expect(eachTurn.startsAt).toBe(getYourMoment(data, each)!.startsAt);
      const alertAt = eachTurn.startsAt - GET_READY_SECONDS * second;
      expect(["speeches", "in-line"]).toContain(at(alertAt - second));
      expect(at(alertAt)).toBe("get-ready");
      expect(at(eachTurn.startsAt)).toBe("on-stage");
      expect(at(eachTurn.endsAt)).toBe("graduated");
    }
  });

  it("alerts the first college's families while the speeches are ending", () => {
    const first = data.graduates.reduce((earliest, each) =>
      getYourMoment(data, each)!.startsAt < getYourMoment(data, earliest)!.startsAt
        ? each
        : earliest,
    );
    const firstTurn = getFamilyTurn(data, profileFromGraduate(first), first)!;
    const alertAt = firstTurn.startsAt - GET_READY_SECONDS * second;
    expect(alertAt).toBeLessThan(night.processionStartsAt);
    expect(
      getFamilyCompanion(data, profileFromGraduate(first), first, alertAt + second)?.stage,
    ).toBe("get-ready");
  });

  it("counts the places still ahead down to zero", () => {
    const early = getFamilyCompanion(data, profile, graduate, turn.startsAt - 60 * second)!;
    const late = getFamilyCompanion(data, profile, graduate, turn.startsAt - 10 * second)!;
    expect(early.placesAhead).toBe(60 / data.procession.paceSecondsPerGraduate);
    expect(late.placesAhead).toBeLessThan(early.placesAhead!);
    expect(getFamilyCompanion(data, profile, graduate, turn.startsAt)!.placesAhead).toBeNull();
  });

  it("marks exactly one step of the night as now", () => {
    for (const now of [night.gatesOpenAt, night.startsAt, turn.startsAt, night.endsAt]) {
      const steps = getFamilyCompanion(data, profile, graduate, now)!.steps;
      expect(steps.filter((step) => step.state === "now")).toHaveLength(1);
    }
  });

  it("follows the college's turn when the link has no graduate record", () => {
    const typed = {
      gender: profile.gender,
      degree: profile.degree,
      collegeCode: profile.collegeCode,
    };
    const collegeTurn = getFamilyTurn(data, typed, null)!;
    expect(collegeTurn.isOwn).toBe(false);
    expect(collegeTurn.isEstimate).toBe(true);
    expect(collegeTurn.startsAt).toBeLessThanOrEqual(turn.startsAt);
    expect(collegeTurn.endsAt).toBeGreaterThan(turn.startsAt);
    expect(getFamilyCompanion(data, typed, null, turn.startsAt)?.stage).toBe("on-stage");
  });
});

describe("companionWords", () => {
  const reader = { who: "رهف", isFemale: graduate.gender === "female", graduate };
  const wordsAt = (now: number) =>
    companionWords(data, getFamilyCompanion(data, profile, graduate, now)!, reader);

  it("tells the family to get the camera ready, then congratulates", () => {
    expect(wordsAt(turn.startsAt - minute).headline).toBe("جهّزوا الكاميرا!");
    expect(wordsAt(turn.startsAt).headline).toContain("على المنصة الآن");
    expect(wordsAt(turn.endsAt).headline).toContain("مبروك");
  });

  it("names the exit after the ceremony", () => {
    expect(wordsAt(night.endsAt + minute).detail).toContain(graduate.stadiumExit);
  });

  it("writes the last minutes as minutes and seconds", () => {
    expect(minutesAndSeconds(105 * second, 0)).toBe("1:45");
    expect(minutesAndSeconds(0, 5 * second)).toBe("0:00");
  });
});

describe("the night preview", () => {
  it("starts before the alert, passes the turn and then ends", () => {
    expect(previewMoment(turn.startsAt, 0)).toBeLessThan(
      turn.startsAt - GET_READY_SECONDS * second,
    );
    expect(stageAt(previewMoment(turn.startsAt, 0))).not.toBe("get-ready");
    expect(isPreviewOver(turn.startsAt, 0)).toBe(false);
    expect(isPreviewOver(turn.startsAt, 10 * minute)).toBe(true);
  });
});

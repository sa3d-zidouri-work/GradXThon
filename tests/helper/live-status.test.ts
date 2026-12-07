// Live mode on ceremony night: hidden on other days, and one clear line for the graduate in
// each phase, from the time to the start to their turn on stage and their exit wave.
import { describe, expect, it } from "vitest";
import { getLiveStatus } from "@/components/helper/live-status";
import { getJourneyData } from "@/data";
import { getCeremonyNight, getYourMoment, profileFromGraduate } from "@/engine";

const data = getJourneyData();
const night = getCeremonyNight(data);
const graduate = data.graduates[0];
const profile = profileFromGraduate(graduate);
const moment = getYourMoment(data, graduate);
const minute = 60_000;
const statusAt = (now: number) => getLiveStatus(data, profile, graduate, now, "ar");

describe("getLiveStatus", () => {
  it("stays hidden before the gates open and after the transfer ends", () => {
    expect(statusAt(night.gatesOpenAt - minute)).toBeNull();
    expect(statusAt(night.transferEndsAt + minute)).toBeNull();
  });

  it("counts down to the start while the gates are open", () => {
    expect(statusAt(night.gatesOpenAt + minute)?.personalLine).toContain("يبدأ الحفل");
  });

  it("follows the graduate's own turn on stage during the procession", () => {
    expect(moment).not.toBeNull();
    const startsAt = moment!.startsAt;
    if (startsAt - 20 * minute > night.processionStartsAt) {
      expect(statusAt(startsAt - 20 * minute)?.personalLine).toContain("تمر بالمنصة في المسيرة");
    }
    expect(statusAt(startsAt + 30_000)?.personalLine).toBe("دورك الآن: أنت تمر بالمنصة!");
    expect(statusAt(startsAt + 5 * minute)?.personalLine).toContain("مبروك");
  });

  it("names who is on stage during the procession", () => {
    expect(statusAt(night.processionStartsAt + 30_000)?.onStageNow).toContain("يمر بالمنصة الآن");
    expect(statusAt(night.startsAt + minute)?.onStageNow).toBeNull();
  });

  it("gives the exit wave after the ceremony", () => {
    const line = statusAt(night.endsAt + minute)?.personalLine;
    expect(line).toContain(graduate.stadiumExit);
  });

  it("shows the night's five steps with exactly one current step", () => {
    const status = statusAt(night.startsAt + minute);
    expect(status?.timeline).toHaveLength(5);
    expect(status?.timeline.filter((step) => step.state === "now")).toHaveLength(1);
    expect(status?.timeline[0].state).toBe("done");
  });
});

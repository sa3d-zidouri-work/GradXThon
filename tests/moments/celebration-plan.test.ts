// How big each station's celebration is on the organizer data, and how the finale's sound,
// vibration and fireworks share one beat. Features 8, 19 and 35.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import {
  effectBudget,
  fireworkBurstTimes,
  fireworkLaunchTimes,
  pickCelebrationSize,
  SPARK_LIFE_SECONDS,
} from "@/components/moments/celebration-plan";
import { vibrationPattern } from "@/components/moments/haptics";
import { getJourneyData } from "@/data";
import { zonedLocalToEpoch } from "@/lib/time-zone";

const data = getJourneyData();
const at = (local: string) => zonedLocalToEpoch(local, data.meta.timeZone);
const station = (id: string) => data.stations.find((candidate) => candidate.id === id)!;
const sizeOf = (id: string, local: string, isCeremonyDay: boolean) =>
  pickCelebrationSize(station(id), at(local), data.meta.ceremonyStartsAt, isCeremonyDay);

describe("celebration size", () => {
  it("does not celebrate a station that has not opened yet", () => {
    expect(sizeOf("rehearsal", "2027-03-25T10:00", false)).toBeNull();
  });

  it("celebrates a station that is open or done with a small burst on ordinary days", () => {
    expect(sizeOf("gown-pickup", "2027-04-05T10:00", false)).toBe("small");
    expect(sizeOf("graduation-status", "2027-04-05T10:00", false)).toBe("small");
  });

  it("celebrates big on ceremony day before the ceremony starts", () => {
    expect(sizeOf("gate", "2027-04-15T17:00", true)).toBe("big");
  });

  it("throws the finale for the stations that start with the ceremony", () => {
    expect(sizeOf("procession", "2027-04-15T21:00", true)).toBe("finale");
    expect(sizeOf("after", "2027-04-15T22:30", true)).toBe("finale");
  });

  it("goes back to a small burst after ceremony day", () => {
    expect(sizeOf("after", "2027-04-20T10:00", false)).toBe("small");
  });
});

describe("effect budget", () => {
  it("only the finale has fireworks, and it throws the most caps", () => {
    expect(effectBudget("small", "full").fireworks).toBe(0);
    expect(effectBudget("big", "full").fireworks).toBe(0);
    expect(effectBudget("finale", "full").caps).toBeGreaterThan(effectBudget("big", "full").caps);
  });

  it("gives lite phones fewer pieces for the same length of time", () => {
    const lite = effectBudget("finale", "lite");
    const full = effectBudget("finale", "full");
    expect(lite.caps).toBeLessThan(full.caps);
    expect(lite.durationMs).toBe(full.durationMs);
  });

  it("throws caps only for women, who wear the mortarboard; men get more confetti", () => {
    const man = effectBudget("finale", "full", false);
    const woman = effectBudget("finale", "full", true);
    expect(man.caps).toBe(0);
    expect(woman.caps).toBeGreaterThan(0);
    expect(man.confetti).toBeGreaterThan(woman.confetti);
    expect(man.fireworks).toBe(woman.fireworks);
  });

  it("ends every firework before the celebration fades", () => {
    for (const tier of ["full", "lite"] as const) {
      const budget = effectBudget("finale", tier);
      const lastBurst = Math.max(...fireworkBurstTimes(budget.fireworks));
      expect((lastBurst + SPARK_LIFE_SECONDS) * 1000).toBeLessThan(budget.durationMs);
    }
  });
});

describe("one beat for fireworks, sound and vibration", () => {
  it("bursts each shell after it launches", () => {
    const launches = fireworkLaunchTimes(4);
    fireworkBurstTimes(4).forEach((burst, index) => expect(burst).toBeGreaterThan(launches[index]));
  });

  it("pulses the finale vibration at every burst", () => {
    const bursts = fireworkBurstTimes(3);
    const pattern = vibrationPattern("finale", bursts);
    expect(pattern).toHaveLength(1 + bursts.length * 2);
    let elapsed = 0;
    const pulseStarts: number[] = [];
    pattern.forEach((length, index) => {
      if (index % 2 === 0 && index > 0) pulseStarts.push(elapsed);
      elapsed += length;
    });
    expect(pulseStarts).toEqual(bursts.map((burst) => Math.round(burst * 1000)));
  });

  it("keeps small celebrations to one short tap", () => {
    expect(vibrationPattern("small", [])).toEqual([30]);
  });
});

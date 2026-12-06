// Colleges leave in waves, earliest first, and each wave's photo window runs until the next
// wave reaches the same exit. Feature 22. Owner: stream 7 (campus, buses and exit).
import { describe, expect, it } from "vitest";
import type { Profile } from "@/contracts/domain";
import { getExitWaves, getPhotoWindow } from "@/components/exit/exit-waves";
import { getJourneyData } from "@/data";
import { getExitWindow } from "@/engine";

const data = getJourneyData();

describe("exit waves", () => {
  const waves = getExitWaves(data);

  it("has waves at the exits the graduates use, earliest first", () => {
    const exits = new Set(data.graduates.map((graduate) => graduate.stadiumExit));
    expect([...waves.keys()].every((exit) => exits.has(exit))).toBe(true);
    for (const list of waves.values()) {
      const times = list.map((wave) => wave.leaveAt);
      expect(times).toEqual([...times].sort((a, b) => a - b));
    }
  });

  it("counts every graduate once", () => {
    const counted = [...waves.values()].flat().reduce((sum, wave) => sum + wave.graduates, 0);
    expect(counted).toBe(data.graduates.length);
  });
});

describe("photo window", () => {
  it.each(data.graduates.slice(0, 40).map((graduate) => [graduate.id, graduate] as const))(
    "%s gets a window that starts when their wave leaves",
    (_id, graduate) => {
      const profile: Profile = {
        gender: graduate.gender,
        collegeCode: graduate.collegeCode,
        degree: graduate.degree,
      };
      const window = getPhotoWindow(data, profile);
      const wave = getExitWindow(data, profile);
      expect(window?.from).toBe(wave?.leaveAt);
      if (window) expect(window.to).toBeGreaterThan(window.from);
    },
  );
});

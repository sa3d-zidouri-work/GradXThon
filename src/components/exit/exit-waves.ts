// The exit waves: each college leaves the stadium by the procession's exit gate as its march
// ends (the engine's exit windows), so the exit panel can show your photo window and the
// simulation can stagger the crowd. Features 22, 23. Owner: stream 7 (campus, buses and exit).
import type { JourneyData, Profile } from "@/contracts/domain";
import { getExitWindow } from "@/engine";

export interface ExitWave {
  collegeCode: string;
  /** Graduates in this wave in graduates.json, used to share out the crowd. */
  graduates: number;
  leaveAt: number;
}

/** One wave per college, gender and degree among the graduates, by exit, earliest first. */
export function getExitWaves(data: JourneyData): Map<string, ExitWave[]> {
  const groups = new Map<string, { profile: Profile; graduates: number }>();
  for (const graduate of data.graduates) {
    const key = `${graduate.gender}/${graduate.collegeCode}/${graduate.degree}`;
    const group = groups.get(key) ?? {
      profile: {
        gender: graduate.gender,
        collegeCode: graduate.collegeCode,
        degree: graduate.degree,
      },
      graduates: 0,
    };
    group.graduates += 1;
    groups.set(key, group);
  }
  const wavesByExit = new Map<string, ExitWave[]>();
  for (const { profile, graduates } of groups.values()) {
    const window = getExitWindow(data, profile);
    if (!window) continue;
    const waves = wavesByExit.get(window.exitName) ?? [];
    waves.push({ collegeCode: profile.collegeCode, graduates, leaveAt: window.leaveAt });
    wavesByExit.set(window.exitName, waves);
  }
  for (const waves of wavesByExit.values()) waves.sort((a, b) => a.leaveAt - b.leaveAt);
  return wavesByExit;
}

/** Model estimate, not organizer data: the shortest photo stop at the meeting point. */
export const photoMinutes = 10;

export interface PhotoWindow {
  from: number;
  to: number;
}

/**
 * Your photo window: from your wave's leaving time until the next wave reaches the same exit,
 * so each college has the meeting point to itself, and never shorter than the photo stop. The
 * last wave gets the same length as the one before it.
 */
export function getPhotoWindow(data: JourneyData, profile: Profile): PhotoWindow | null {
  const yours = getExitWindow(data, profile);
  if (!yours) return null;
  const times = [...new Set((getExitWaves(data).get(yours.exitName) ?? []).map((w) => w.leaveAt))];
  const index = times.indexOf(yours.leaveAt);
  const next = times[index + 1];
  const previous = times[index - 1];
  const length =
    next !== undefined
      ? next - yours.leaveAt
      : previous !== undefined
        ? yours.leaveAt - previous
        : data.crowd.exit.transferMinutes * 60_000;
  return { from: yours.leaveAt, to: yours.leaveAt + Math.max(length, photoMinutes * 60_000) };
}

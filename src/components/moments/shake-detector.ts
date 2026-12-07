// Tells a real shake of the phone from ordinary movement: a few sharp jolts close together.
// Plain TypeScript (no React), so it is unit tested. Feature 35 (small surprises: motion and
// sound). Owner: stream 4 (moments, sharing and offline).

export interface MotionReading {
  /** Acceleration in m/s² on each axis, gravity included (what every phone reports). */
  x: number;
  y: number;
  z: number;
  /** Milliseconds. */
  at: number;
}

/** A jolt: the acceleration jumps by at least this much between two readings (m/s²). */
const joltSize = 14;
/** This many jolts ... */
const joltsNeeded = 4;
/** ... within this many milliseconds make a shake. */
const windowMs = 1000;
/** After a shake, wait this long before the next one counts. */
const restMs = 9000;

/** Returns a function to feed readings to; it answers true once per shake. */
export function createShakeDetector(): (reading: MotionReading) => boolean {
  let last: MotionReading | null = null;
  let jolts: number[] = [];
  let lastShakeAt = -Infinity;

  return (reading) => {
    const before = last;
    last = reading;
    if (!before) return false;
    const change = Math.hypot(reading.x - before.x, reading.y - before.y, reading.z - before.z);
    if (change < joltSize) return false;
    jolts = [...jolts.filter((at) => reading.at - at < windowMs), reading.at];
    if (jolts.length < joltsNeeded || reading.at - lastShakeAt < restMs) return false;
    jolts = [];
    lastShakeAt = reading.at;
    return true;
  };
}

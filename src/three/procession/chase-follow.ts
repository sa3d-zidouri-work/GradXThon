// How the ride's camera follows you, like a third-person game camera: every number it moves
// (its heading, where it stands, where it aims) glides to its goal on a critically damped
// spring, so it starts and stops softly, never overshoots, and a corner swings the camera
// round behind you instead of snapping. Plain math, no 3D objects, so it can be tested.
// Feature 15. Owner: stream 6 (procession and figures).

/** One number on a spring: where it is and how fast it moves. */
export interface Spring {
  value: number;
  speed: number;
}

export const createSpring = (value = 0): Spring => ({ value, speed: 0 });

/** Puts a spring at `value`, at rest: a cut. */
export function snapSpring(spring: Spring, value: number) {
  spring.value = value;
  spring.speed = 0;
}

/**
 * Moves the spring toward `goal` over about `smoothTime` seconds without overshooting
 * (the closed form of a critically damped spring, stable at any frame length).
 */
export function dampSpring(spring: Spring, goal: number, smoothTime: number, delta: number): number {
  const omega = 2 / Math.max(smoothTime, 0.0001);
  const x = omega * delta;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const offset = spring.value - goal;
  const pull = (spring.speed + omega * offset) * delta;
  spring.speed = (spring.speed - omega * pull) * decay;
  spring.value = goal + (offset + pull) * decay;
  return spring.value;
}

/** The same for an angle in radians: always turns the short way round. */
export function dampAngle(spring: Spring, goal: number, smoothTime: number, delta: number): number {
  const turn = Math.atan2(Math.sin(goal - spring.value), Math.cos(goal - spring.value));
  return dampSpring(spring, spring.value + turn, smoothTime, delta);
}

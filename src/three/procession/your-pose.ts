// Where your own figure is for the walk-with-me ride: on your walk in from your arrival
// gate to your chair while the ride walks you in, otherwise wherever the procession
// timeline puts you on the night's clock. Shared by your figure and the ride's camera, so
// they always agree. Feature 15. Owner: stream 6 (procession and figures).
import type { FigurePose } from "@/three/figures/figure-pose";
import { useProcessionClock } from "./procession-clock";
import type { ProcessionPlan, ProcessionWalker } from "./procession-plan";

export function poseYou(plan: ProcessionPlan, walker: ProcessionWalker, pose: FigurePose) {
  const { time, walkInSeconds } = useProcessionClock.getState();
  const walked = walkInSeconds === null || !plan.walkIn ? null : walkInSeconds * plan.marchSpeed;
  if (walked === null || !plan.walkIn || walked >= plan.walkIn.length) {
    // Walked in: seated in your chair, as at any moment before you stand up.
    plan.timeline.poseAt(walker, walked === null ? time : plan.window.from, pose);
    return;
  }
  const point = plan.walkIn.pointAt(walked);
  Object.assign(pose, {
    x: point.x,
    y: 0,
    z: point.z,
    heading: point.heading,
    seated: false,
    walked,
    visible: true,
  });
}

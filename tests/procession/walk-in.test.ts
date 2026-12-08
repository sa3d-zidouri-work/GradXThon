// Your walk in for the ride: it starts on the field just inside the stands, on the way from
// your arrival gate, and ends in your chair through the aisle you leave by; no way in when
// the route does not end at your gate. Feature 15. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";
import { buildProcessionPlan } from "@/three/procession/procession-plan";
import { buildWalkIn, clearOfStands, ovalRadius } from "@/three/procession/walk-in";
import { stands } from "@/three/stadium/stadium-shape";

const data = getJourneyData();
const graduate = data.graduates[0];
const plan = buildProcessionPlan(data, profileFromGraduate(graduate), graduate);

describe("walk in", () => {
  it("starts inside the stands on the way from the gate and ends in your chair", () => {
    const walkIn = plan.walkIn!;
    expect(walkIn).not.toBeNull();
    expect(ovalRadius(walkIn.start)).toBeCloseTo(stands.frontRadius - clearOfStands, 1);
    const you = plan.walkers.find((walker) => walker.position === plan.yourPlace?.position)!;
    expect(walkIn.end).toEqual(you.seat);
    // The last steps are your way out walked backwards: legroom, then the chair.
    expect(walkIn.points.at(-2)).toEqual(you.wayToLine.points[1]);
  });

  it("has no way in when the route does not end at your arrival gate", () => {
    const route = data.procession.route;
    expect(buildWalkIn(route, [0, 0], [[0, 0], [1, 0]], 50)).toBeNull();
  });
});

// Everything the procession views need, built once from the data: the walkers in the
// engine's line-up order with their seats, ways out of the chairs and colors, the flag
// bearers' sections, your place in line and your walk in from your arrival gate, the route,
// the timeline and the time window of the whole procession.
// Plain TypeScript, shared by the 3D scene, the 2D map and the controls.
// Features 10 and 14 (view). Owner: stream 6 (procession and figures).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import {
  type ExitWalk,
  getCollegeMoment,
  getExitWalk,
  getGroupExitPosition,
  getProcessionLineUp,
  getStageCrossingAt,
  getYourMoment,
} from "@/engine";
import { figureLook } from "@/three/figures/figure-look";
import type { FigureVariant } from "@/three/figures/figure-pose";
import { processionLook } from "./procession-look";
import {
  createProcessionTimeline,
  type ProcessionTimeline,
  type Walker,
} from "./procession-timeline";
import { createRoutePath, createWalkPath, type RoutePath, type WalkPath } from "./route-path";
import { seatGroundPoint, type SeatBlock } from "./seat-position";
import { buildWalkIn } from "./walk-in";
import { createChairWays } from "./way-to-line";

export interface ProcessionWalker extends Walker {
  color: string;
  variant: FigureVariant;
}

/** A stretch of the line led by one flag bearer. */
export interface FlagSection {
  firstPosition: number;
  color: string;
  variant: FigureVariant;
}

export interface YourPlace {
  position: number;
  /** false when the profile is not a known graduate: the first place of your college. */
  exact: boolean;
}

export interface ProcessionPlan {
  walkers: ProcessionWalker[];
  sections: FlagSection[];
  yourPlace: YourPlace | null;
  route: RoutePath;
  /** Your walk from your arrival gate's tunnel to your chair, or null without one. */
  walkIn: WalkPath | null;
  /** The line's walking speed, meters per simulated second. */
  marchSpeed: number;
  timeline: ProcessionTimeline;
  /** When a place in line crosses the stage, epoch ms (the engine's estimate). */
  crossingAt: (position: number) => number;
  /** From the first graduate leaving a seat to the last one out of the exit gate, epoch ms. */
  window: { from: number; to: number };
}

const windowMarginMs = 30_000;

function findYourPlace(data: JourneyData, profile: Profile, graduate: Graduate | null) {
  const exact = getYourMoment(data, graduate);
  if (exact) return { position: exact.positionInLine, exact: true };
  const college = getCollegeMoment(data, profile);
  return college ? { position: college.positionInLine, exact: false } : null;
}

let lastPlan: { key: unknown[]; plan: ProcessionPlan } | null = null;

/** The plan for this graduate, built once and shared by the scene, the map and the panel. */
export function getProcessionPlan(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
): ProcessionPlan {
  const key = [data, profile.gender, profile.collegeCode, profile.degree, graduate?.id];
  if (!lastPlan || key.some((part, index) => part !== lastPlan!.key[index])) {
    lastPlan = { key, plan: buildProcessionPlan(data, profile, graduate) };
  }
  return lastPlan.plan;
}

export function buildProcessionPlan(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
): ProcessionPlan {
  const blocks = new Map<string, SeatBlock>(data.seating.blocks.map((block) => [block.id, block]));
  const route = createRoutePath(data.procession.route, data.procession.stageCrossing);
  const chairWays = createChairWays(data.seating.blocks, route.start);
  const colorOf = new Map(data.colleges.map((college) => [college.code, college.color]));
  const walkers: ProcessionWalker[] = [];
  const sections: FlagSection[] = [];

  let previous: { groupId: string; section: string } | null = null;
  const exitWalks = new Map<string, ExitWalk>();
  const exitWalkOf = (groupId: string) => {
    if (!exitWalks.has(groupId)) {
      exitWalks.set(groupId, getExitWalk(data.procession, getGroupExitPosition(data, groupId)));
    }
    return exitWalks.get(groupId)!;
  };

  for (const place of getProcessionLineUp(data)) {
    const block = blocks.get(place.blockId);
    if (!block) continue;
    const variant: FigureVariant = block.group === "women" ? "female" : "male";
    const color = colorOf.get(place.collegeCode) ?? figureLook.highlight;
    const seat = seatGroundPoint(block, place.row, place.number);
    walkers.push({
      position: place.position,
      seat,
      wayToLine: createWalkPath(chairWays.toLine(block, place.row, place.number)),
      color,
      variant,
      exit: exitWalkOf(place.groupId),
    });

    // Line-up charts: the men of each college walk behind two flags, one for bachelor and
    // one for graduate studies; each women's group walks behind a single flag.
    const section = block.group === "men" ? `${place.collegeCode}/${block.degreeGroup}` : "";
    if (!previous || previous.groupId !== place.groupId || previous.section !== section) {
      sections.push({
        firstPosition: place.position,
        color: block.group === "men" ? color : figureLook.groupFlag,
        variant,
      });
    }
    previous = { groupId: place.groupId, section };
  }

  const { procession, seating } = data;
  const crossingAt = (position: number) => getStageCrossingAt(data, position);
  const marchSpeed = processionLook.walkerSpacing / procession.paceSecondsPerGraduate;
  const timeline = createProcessionTimeline({
    route,
    crossingAt,
    speed: marchSpeed,
    facing: seating.stage.center,
  });
  const yourPlace = findYourPlace(data, profile, graduate);
  const you = walkers.find((walker) => walker.position === yourPlace?.position);
  const arrival = data.campus.arrivalPlans.find((plan) => plan.gender === profile.gender);
  const gate = seating.gates.find((each) => each.id === arrival?.gateId);
  const walkIn =
    you && gate ? buildWalkIn(procession.route, gate.position, you.wayToLine.points, chairWays.openFieldX) : null;

  const leaves = walkers.map((walker) => timeline.leavesSeatAt(walker));
  const exits = walkers.map((walker) => timeline.throughExitGateAt(walker));
  return {
    walkers,
    sections,
    yourPlace,
    route,
    walkIn: walkIn && createWalkPath(walkIn),
    marchSpeed,
    timeline,
    crossingAt,
    window: {
      from: Math.min(...leaves) - windowMarginMs,
      to: Math.max(...exits) + windowMarginMs,
    },
  };
}

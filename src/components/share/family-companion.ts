// The live family companion: on ceremony night the family page answers "where is our graduate
// right now?", stage by stage, and knows when to say "get the camera ready". No GPS and no
// server: every time comes from the journey engine (the night's clock and the line-up).
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { ExitWindow, LineUpPlace } from "@/contracts/engine";
import {
  findCollege,
  findCollegeStart,
  findPlaceInLine,
  getCeremonyNight,
  getExitWindow,
  getLivePhase,
  getPlaceOnStage,
  getProcessionLineUp,
  getStageCrossingAt,
} from "@/engine";

export type CompanionStage =
  "gathering" | "seated" | "speeches" | "in-line" | "get-ready" | "on-stage" | "graduated" | "exit";

/** The graduate's turn on stage as the family follows it. */
export interface FamilyTurn {
  startsAt: number;
  /** When the family can put the camera down. */
  endsAt: number;
  positionInLine: number;
  /** False when the link has no graduate record: the turn is then their college's. */
  isOwn: boolean;
  isEstimate: boolean;
}

export interface CompanionStep {
  stage: CompanionStage;
  startsAt: number;
  state: "done" | "now" | "next";
}

export interface FamilyCompanion {
  stage: CompanionStage;
  turn: FamilyTurn | null;
  /** Places in the line still ahead of the graduate, while they wait for their turn. */
  placesAhead: number | null;
  /** The college crossing the stage right now, during the procession. */
  onStageCollege: string | null;
  exit: ExitWindow | null;
  steps: CompanionStep[];
}

/** The alert goes off this long before the turn, so the camera is up in time. */
export const GET_READY_SECONDS = 120;
/** A known graduate stays "on stage" this long: the handshake and the walk off. */
const OWN_TURN_SECONDS = 40;

/** The college's places walk one after another: the turn ends with the last of them. */
function collegeTurnEndsAt(data: JourneyData, start: LineUpPlace): number {
  const places = getProcessionLineUp(data);
  let last = start.position;
  while (
    places[last + 1]?.groupId === start.groupId &&
    places[last + 1]?.collegeCode === start.collegeCode
  ) {
    last++;
  }
  return getStageCrossingAt(data, last + 1);
}

export function getFamilyTurn(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
): FamilyTurn | null {
  const ownPlace = graduate ? findPlaceInLine(data, graduate) : null;
  if (ownPlace) {
    const startsAt = getStageCrossingAt(data, ownPlace.position);
    return {
      startsAt,
      endsAt: startsAt + OWN_TURN_SECONDS * 1000,
      positionInLine: ownPlace.position,
      isOwn: true,
      isEstimate: data.procession.estimate || data.seating.estimate,
    };
  }
  const collegeStart = findCollegeStart(data, profile);
  if (!collegeStart) return null;
  return {
    startsAt: getStageCrossingAt(data, collegeStart.position),
    endsAt: collegeTurnEndsAt(data, collegeStart),
    positionInLine: collegeStart.position,
    isOwn: false,
    isEstimate: true,
  };
}

/** True in the last minutes before the turn, when the camera should come up. */
function isTimeToGetReady(turn: FamilyTurn | null, now: number): boolean {
  return turn !== null && now >= turn.startsAt - GET_READY_SECONDS * 1000 && now < turn.startsAt;
}

function stageDuringProcession(turn: FamilyTurn | null, now: number): CompanionStage {
  if (!turn || now < turn.startsAt) return "in-line";
  return now < turn.endsAt ? "on-stage" : "graduated";
}

/** The step of the night each stage belongs to: the alert is part of the wait in line. */
const stepOfStage: Record<CompanionStage, CompanionStage> = {
  gathering: "gathering",
  seated: "seated",
  speeches: "speeches",
  "in-line": "in-line",
  "get-ready": "in-line",
  "on-stage": "on-stage",
  graduated: "on-stage",
  exit: "exit",
};

/** What the family sees at this moment, or null when it is not ceremony night. */
export function getFamilyCompanion(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  now: number,
): FamilyCompanion | null {
  const phase = getLivePhase(data, now);
  if (phase === "before" || phase === "after") return null;
  const night = getCeremonyNight(data);
  const turn = getFamilyTurn(data, profile, graduate);
  const stageByPhase = {
    "gates-open": "gathering",
    seated: "seated",
    speeches: "speeches",
    procession: stageDuringProcession(turn, now),
    exit: "exit",
  } as const;
  /** The first colleges walk as the speeches end, so the alert can come before the march. */
  const stage: CompanionStage = isTimeToGetReady(turn, now) ? "get-ready" : stageByPhase[phase];

  const onStage = phase === "procession" ? getPlaceOnStage(data, now) : null;
  const isWaiting = stage === "in-line" || stage === "get-ready";
  const stepStarts: [CompanionStage, number][] = [
    ["gathering", night.gatesOpenAt],
    ["seated", night.lastArrivalsAt],
    ["speeches", night.startsAt],
    ["in-line", night.processionStartsAt],
    ...(turn ? ([["on-stage", turn.startsAt]] as [CompanionStage, number][]) : []),
    ["exit", night.endsAt],
  ];
  const currentStep = stepStarts.findIndex(([step]) => step === stepOfStage[stage]);
  return {
    stage,
    turn,
    placesAhead:
      turn && isWaiting ? Math.max(0, turn.positionInLine - (onStage?.position ?? 0)) : null,
    onStageCollege: onStage ? (findCollege(data, onStage.collegeCode)?.name ?? null) : null,
    exit: phase === "exit" ? getExitWindow(data, profile) : null,
    steps: stepStarts.map(([step, startsAt], index) => ({
      stage: step,
      startsAt,
      state: index === currentStep ? "now" : index < currentStep ? "done" : "next",
    })),
  };
}

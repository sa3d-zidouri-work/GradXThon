// Engine contract: what the journey engine returns. The UI and the 3D scenes only use these
// types, so the engine can change inside without breaking them. Owner: integration.
import type { EpochMs, GenderDetails, Station } from "./domain";

/** Where a station stands at a given moment. */
export type StationStatus = "done" | "open" | "upcoming";

/** A station as one graduate sees it: only their gender's details, plus its status. */
export interface StationView extends Station {
  details: GenderDetails | null;
  status: StationStatus;
  isToday: boolean;
}

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isOver: boolean;
}

/** Roughly when a graduate crosses the stage (feature 14). */
export interface YourMoment {
  startsAt: EpochMs;
  /** Graduates ahead of this one in the procession. */
  positionInLine: number;
  isEstimate: boolean;
}

/** Ceremony-night phases for live mode (feature 42). */
export type LivePhase =
  "before" | "gates-open" | "seated" | "speeches" | "procession" | "exit" | "after";

/** A field that changed between two versions of the data (feature 48). */
export interface DataChange {
  stationId: string;
  field: string;
  before: string;
  after: string;
}

/** When to leave so you reach your gate in a quiet slot (feature 49). */
export interface ArrivalAdvice {
  arriveBy: EpochMs;
  crowdLevel: "low" | "medium" | "high";
  isEstimate: boolean;
}

/** A graduate's exit window and meeting plan after the ceremony (features 22 and 23). */
export interface ExitWindow {
  leaveAt: EpochMs;
  exitName: string;
  isEstimate: boolean;
}

/** One place in the procession line, first walker first (features 10, 14, 15). */
export interface LineUpPlace {
  /** 0 for the first graduate to cross the stage. */
  position: number;
  /** The procession.json group this place walks with. */
  groupId: string;
  collegeCode: string;
  /** The seating block, the same id as a graduate's seat zone. */
  blockId: string;
  row: number;
  number: number;
  /** The graduate in this seat, or null for a seat we have no record for. */
  graduateId: string | null;
}

/** The ceremony night on one clock, so live mode, exits and arrival advice agree. */
export interface CeremonyNight {
  /** The first visitor arrival slot in crowd.json. */
  gatesOpenAt: EpochMs;
  /** The last arrival slot: the final arrivals take their seats. */
  lastArrivalsAt: EpochMs;
  startsAt: EpochMs;
  processionStartsAt: EpochMs;
  /** When the last place in the line has crossed the stage. */
  processionEndsAt: EpochMs;
  /** The ceremony station's closing time, or the end of the procession if that is later. */
  endsAt: EpochMs;
  /** When the transfer from campus is over (crowd.json exit.transferMinutes). */
  transferEndsAt: EpochMs;
}

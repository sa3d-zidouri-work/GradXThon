// Domain contract: the clean types the whole app works with, after the data adapter has
// checked and normalized the raw files. Times are epoch milliseconds (easy to compare,
// safe to pass from server to client). Owner: integration.
import type {
  BusLinesFile,
  CameraShotsFile,
  CampusFile,
  ChaptersFile,
  CrowdFile,
  FaqFile,
  ParkingFile,
  PrayerFile,
  ProcessionFile,
  SeatingLayoutFile,
} from "./data-files";

export type Gender = "male" | "female";
export type Degree = "bachelor" | "master" | "phd";
export type EpochMs = number;

/** What the graduate tells us once: gender, college and degree (requirement: ask once). */
export interface Profile {
  gender: Gender;
  collegeCode: string;
  degree: Degree;
  /** Optional, typed by the graduate or taken from a mock graduate. */
  name?: string;
  /** Set when the profile comes from a known graduate (persona switcher, real portal). */
  graduateId?: string;
}

export interface College {
  code: string;
  name: string;
  color: string;
  menFieldOrder: number;
  graduateCount: number | null;
}

/** Details that differ for men and women, e.g. { location: "مبنى 54، غرفة 004" }. */
export type GenderDetails = Record<string, string | string[]>;

export interface Station {
  id: string;
  order: number;
  phase: string;
  title: string;
  question: string;
  opensAt: EpochMs;
  closesAt: EpochMs;
  summary: string;
  steps: string[];
  detailsByGender: Record<Gender, GenderDetails | null>;
  guests: Record<string, string | Record<string, string>> | null;
  rules: string[];
  location: string;
  bring: string[];
  nextDeadline: { label: string; at: EpochMs } | null;
  links: { label: string; url: string }[];
  note: string | null;
  source: string;
}

export interface Graduate {
  id: string;
  studentId: string;
  name: string;
  gender: Gender;
  collegeCode: string;
  collegeName: string;
  degree: Degree;
  major: string;
  marchGroup: string;
  collegeOrderInMarch: number;
  seat: { zone: string; row: number; number: number };
  guestTickets: number;
  gownPickupDate: string;
  gownPickupLocation: string;
  stadiumGate: string;
  stadiumExit: string;
}

export interface JourneyMeta {
  batch: number;
  note: string;
  timeZone: string;
  venue: string;
  ceremonyStartsAt: EpochMs;
  rehearsal: { startsAt: EpochMs; endsAt: EpochMs };
  gates: { id: number; name: string }[];
  exits: string[];
}

/** Everything the app knows, loaded once through the data source (src/data). */
export interface JourneyData {
  meta: JourneyMeta;
  stations: Station[];
  graduates: Graduate[];
  colleges: College[];
  seating: SeatingLayoutFile;
  procession: ProcessionFile;
  parking: ParkingFile;
  busLines: BusLinesFile;
  campus: CampusFile;
  prayer: PrayerFile;
  crowd: CrowdFile;
  faq: FaqFile;
  chapters: ChaptersFile;
  cameraShots: CameraShotsFile;
}

// Data contract: the exact shape of every JSON file in /data, checked when the app loads.
// Requirement: nothing hardcoded; the real portal can send these same shapes later.
// Owner: integration (change only through the integration stream).
import { z } from "zod";

/** A local Riyadh date-time without offset, as the organizers write it: "2027-04-15T20:00". */
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
const localDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const localTime = z.string().regex(/^\d{2}:\d{2}$/);
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

/** A point on the ground, [x, z] in meters, in the stadium frame (see contracts/scene.ts). */
export const groundPointSchema = z.tuple([z.number(), z.number()]);
/** A point in space, [x, y, z] in meters, in the stadium frame. */
export const spacePointSchema = z.tuple([z.number(), z.number(), z.number()]);

const linkSchema = z.object({ label: z.string(), url: z.string() });
const genderDetailsSchema = z
  .record(z.string(), z.union([z.string(), z.array(z.string())]))
  .nullable();

// ---------- stations.json (organizer file, kept exactly as received) ----------

export const stationRecordSchema = z.object({
  id: z.string(),
  order: z.number().int(),
  phase: z.string(),
  title: z.string(),
  question: z.string(),
  opens_at: localDateTime,
  closes_at: localDateTime,
  summary: z.string(),
  steps: z.array(z.string()),
  male: genderDetailsSchema,
  female: genderDetailsSchema,
  guests: z
    .record(z.string(), z.union([z.string(), z.record(z.string(), z.string())]))
    .nullable()
    .optional(),
  rules: z.array(z.string()).nullable().optional(),
  location: z.string(),
  bring: z.array(z.string()),
  next_deadline: z.object({ label: z.string(), at: localDateTime }).nullable(),
  links: z.array(linkSchema),
  note: z.string().nullable().optional(),
  source: z.string(),
});

export const stationsFileSchema = z.object({
  meta: z.object({
    batch: z.number().int(),
    note: z.string(),
    ceremony: z.object({ date: localDate, start: localTime, venue: z.string() }),
    rehearsal: z.object({ date: localDate, start: localTime, end: localTime }),
    timezone: z.string(),
    stadium_gates: z.array(z.object({ id: z.number().int(), name: z.string() })),
    stadium_exits: z.array(z.string()),
  }),
  stations: z.array(stationRecordSchema),
});

// ---------- graduates.json (organizer mock file, kept exactly as received) ----------

export const graduateRecordSchema = z.object({
  graduate_id: z.string(),
  student_id: z.string(),
  name: z.string(),
  gender: z.enum(["ذكر", "أنثى"]),
  college: z.string(),
  college_code: z.string(),
  degree: z.enum(["بكالوريوس", "ماجستير", "دكتوراه"]),
  major: z.string(),
  march_group: z.string(),
  college_order_in_march: z.number().int(),
  seat_zone: z.string(),
  seat_row: z.number().int(),
  seat_number: z.number().int(),
  guest_tickets: z.number().int(),
  gown_pickup_date: localDate,
  rehearsal_date: localDate,
  ceremony_date: localDate,
  stadium_gate: z.string(),
  stadium_exit: z.string(),
  gown_pickup_location: z.string(),
});
export const graduatesFileSchema = z.array(graduateRecordSchema);

// ---------- Files written by our team ----------

/** Files that hold guesses carry estimate: true, and the app labels those values. */
const estimateFlag = z.boolean();

export const collegesFileSchema = z.object({
  note: z.string().optional(),
  colleges: z.array(
    z.object({
      code: z.string(),
      name: z.string(),
      color: hexColor,
      /** 1 = northernmost men's column on the field. */
      menFieldOrder: z.number().int(),
      /** Graduates in the whole class (for procession timing); null until known. */
      graduateCount: z.number().int().nullable(),
    }),
  ),
});

export const seatingLayoutFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  field: z.object({ length: z.number(), width: z.number() }),
  stage: z.object({ center: groundPointSchema, width: z.number(), depth: z.number() }),
  screens: z.array(
    z.object({ id: z.string(), center: spacePointSchema, width: z.number(), height: z.number() }),
  ),
  gates: z.array(z.object({ id: z.number().int(), position: groundPointSchema })),
  blocks: z.array(
    z.object({
      /** Matches graduates.json seat_zone, e.g. "CCM-MB". */
      id: z.string(),
      collegeCode: z.string(),
      group: z.enum(["men", "women"]),
      degreeGroup: z.enum(["bachelor", "graduate"]),
      /** Ground position of seat (row 1, number 1). */
      origin: groundPointSchema,
      rows: z.number().int(),
      seatsPerRow: z.number().int(),
      rowSpacing: z.number(),
      seatSpacing: z.number(),
      rotationDeg: z.number(),
    }),
  ),
});

export const processionFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  /** Minutes after the ceremony start when the first graduate walks. */
  startOffsetMinutes: z.number(),
  paceSecondsPerGraduate: z.number(),
  route: z.array(groundPointSchema),
  stageCrossing: groundPointSchema,
  groups: z.array(z.object({ id: z.string(), name: z.string(), order: z.number().int() })),
});

export const parkingFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      capacity: z.number().int().nullable(),
      fillOrder: z.array(z.string()),
    }),
  ),
  lots: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      categoryId: z.string(),
      capacity: z.number().int().nullable(),
      polygon: z.array(groundPointSchema),
    }),
  ),
});

export const busLinesFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  lines: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      color: hexColor,
      serves: z.string(),
      stops: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          position: groundPointSchema,
          lotIds: z.array(z.string()),
        }),
      ),
      path: z.array(groundPointSchema),
    }),
  ),
});

export const campusFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  /** Compass bearing, in degrees, that the +x axis of the stadium frame points to. */
  frameBearingDeg: z.number(),
  buildings: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      footprint: z.array(groundPointSchema),
      height: z.number(),
    }),
  ),
  roads: z.array(z.object({ id: z.string(), path: z.array(groundPointSchema), width: z.number() })),
  landmarks: z.array(z.object({ id: z.string(), name: z.string(), position: groundPointSchema })),
  /** Where the frame origin (field center) sits on Earth, for the phone compass. */
  origin: z.object({ latitude: z.number(), longitude: z.number() }).optional(),
  /** Walk from the gathering building to the stadium gate, one plan per gender. */
  arrivalPlans: z
    .array(
      z.object({
        gender: z.enum(["male", "female"]),
        gatheringBuildingId: z.string(),
        gateId: z.number().int(),
        walkPath: z.array(groundPointSchema),
      }),
    )
    .default([]),
  /** Walk from each stadium exit to the meeting point and its bus stop. */
  exitPlans: z
    .array(
      z.object({
        exitName: z.string(),
        exitPosition: groundPointSchema,
        meetingPoint: z.object({ name: z.string(), position: groundPointSchema }),
        walkPath: z.array(groundPointSchema),
        busStopId: z.string(),
      }),
    )
    .default([]),
});

export const prayerFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  location: z.object({ latitude: z.number(), longitude: z.number() }),
  method: z.string(),
  spots: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      position: groundPointSchema,
      forGender: z.enum(["male", "female", "all"]),
    }),
  ),
});

export const crowdFileSchema = z.object({
  estimate: estimateFlag,
  note: z.string().optional(),
  visitors: z.number().int(),
  cars: z.number().int(),
  /** Share of visitors arriving in each time slot on ceremony day (sums to about 1). */
  arrival: z.array(z.object({ time: localTime, share: z.number() })),
  exit: z.object({
    vehicles: z.number().int(),
    accessibleVehicles: z.number().int(),
    transferMinutes: z.number(),
  }),
});

export const faqFileSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      keywords: z.array(z.string()),
      answer: z.string(),
      stationId: z.string(),
      forGender: z.enum(["male", "female"]).optional(),
    }),
  ),
});

const chapterSchema = z.object({
  video: z.string().nullable(),
  poster: z.string().nullable(),
  durationSeconds: z.number(),
  caption: z.string(),
});
export const chaptersFileSchema = z.object({
  opening: chapterSchema,
  chapters: z.array(chapterSchema.extend({ stationId: z.string() })),
});

export const cameraShotsFileSchema = z.object({
  note: z.string().optional(),
  shots: z.array(
    z.object({
      id: z.string(),
      position: spacePointSchema,
      target: spacePointSchema,
      fov: z.number(),
    }),
  ),
});

export type StationsFile = z.infer<typeof stationsFileSchema>;
export type StationRecord = z.infer<typeof stationRecordSchema>;
export type GraduateRecord = z.infer<typeof graduateRecordSchema>;
export type CollegesFile = z.infer<typeof collegesFileSchema>;
export type SeatingLayoutFile = z.infer<typeof seatingLayoutFileSchema>;
export type ProcessionFile = z.infer<typeof processionFileSchema>;
export type ParkingFile = z.infer<typeof parkingFileSchema>;
export type BusLinesFile = z.infer<typeof busLinesFileSchema>;
export type CampusFile = z.infer<typeof campusFileSchema>;
export type PrayerFile = z.infer<typeof prayerFileSchema>;
export type CrowdFile = z.infer<typeof crowdFileSchema>;
export type FaqFile = z.infer<typeof faqFileSchema>;
export type ChaptersFile = z.infer<typeof chaptersFileSchema>;
export type CameraShotsFile = z.infer<typeof cameraShotsFileSchema>;
export type GroundPoint = z.infer<typeof groundPointSchema>;
export type SpacePoint = z.infer<typeof spacePointSchema>;

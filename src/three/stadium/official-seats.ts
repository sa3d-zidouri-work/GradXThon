// The VIP and faculty chairs between the stage and the graduates, read from
// data/official-seats.json (made from the organizers' CAD seating plan by
// scripts/data/seating/official_seats.py) and checked here before the stadium draws them.
// Feature 11. Owner: stream 5 (3D stadium and world).
import { z } from "zod";
import officialSeatsJson from "../../../data/official-seats.json";

const officialSeatGroupSchema = z.object({
  id: z.enum(["vip", "faculty"]),
  label: z.string().min(1),
  /** The count printed beside the group on the plan. */
  labeledCount: z.number().int().positive(),
  /** Turn about +y (radians) that makes a chair facing -x face the stage. */
  heading: z.number(),
  chairs: z.array(z.tuple([z.number(), z.number()])).min(1),
});

const officialSeatsFileSchema = z.object({
  source: z.string().min(1),
  note: z.string(),
  groups: z.array(officialSeatGroupSchema).min(1),
});

export type OfficialSeatGroup = z.infer<typeof officialSeatGroupSchema>;

export const officialSeatGroups: OfficialSeatGroup[] =
  officialSeatsFileSchema.parse(officialSeatsJson).groups;

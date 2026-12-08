// What the helper sends to /api/ask and what it gets back. The page depends only on these
// shapes, so a language model can answer behind the same route later. "lang" picks the
// language of the answer: "ar" (the default, so older callers keep working) or "en".
// Feature 31. Owner: stream 9 (helper, live mode and prayer).
import { z } from "zod";

export const askRequestSchema = z.object({
  /** A typed question, in any Arabic spelling. */
  question: z.string().max(300).optional(),
  /** A tapped suggestion: answers that FAQ item directly. */
  questionId: z.string().optional(),
  /** Questions already answered in this conversation, left out of the suggestions. */
  alreadyAsked: z.array(z.string()).max(100).optional(),
  profile: z
    .object({
      gender: z.enum(["male", "female"]),
      collegeCode: z.string(),
      degree: z.enum(["bachelor", "master", "phd"]),
      name: z.string().optional(),
      graduateId: z.string().optional(),
    })
    .nullable(),
  /** The moment the graduate is living in (real or from the time machine), epoch ms. */
  now: z.number(),
  /** The language to answer in; Arabic when left out. */
  lang: z.enum(["ar", "en"]).optional(),
});

export type AskRequest = z.infer<typeof askRequestSchema>;

export interface SuggestedQuestion {
  id: string;
  question: string;
}

export interface AskResponse {
  /** The answer, filled with the graduate's own facts; null when nothing matched. */
  answer: string | null;
  questionId: string | null;
  question: string | null;
  /** The station the answer belongs to, for the jump-to-station button. */
  stationId: string | null;
  stationTitle: string | null;
  suggestions: SuggestedQuestion[];
}

// The helper's answer endpoint. Today: scripted answers matched from data/faq.json and filled
// with the graduate's own facts, in Arabic or (with "lang": "en") from the English wording in
// data/en/faq.json. Later: the same route can call a language model with our data as its only
// source, and the page does not change.
// Feature 31. Owner: stream 9 (helper, live mode and prayer).
import { getJourneyData } from "@/data";
import { defaultLanguage } from "@/i18n/language";
import { answerQuestion } from "./answer-question";
import { askRequestSchema } from "./ask-contract";

export async function POST(request: Request) {
  const body = askRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json(
      { error: "The request does not match the ask contract." },
      { status: 400 },
    );
  }
  const language = body.data.lang ?? defaultLanguage;
  return Response.json(answerQuestion(getJourneyData(language), body.data));
}

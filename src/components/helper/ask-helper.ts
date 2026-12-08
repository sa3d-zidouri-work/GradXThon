// Sends a question to /api/ask with the chosen language ("lang"). When the network is down (a
// full stadium often has none), the same answer comes from the data already on the phone, in
// that language. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
import { answerQuestion } from "@/app/api/ask/answer-question";
import type { AskRequest, AskResponse } from "@/app/api/ask/ask-contract";
import { getJourneyData } from "@/data";
import type { Language } from "@/i18n/language";

/** The question and the language the answer should come back in. */
export type HelperQuestion = AskRequest & { lang: Language };

export async function askHelper(request: HelperQuestion): Promise<AskResponse> {
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error(`The helper route answered ${response.status}`);
    return (await response.json()) as AskResponse;
  } catch {
    return answerQuestion(getJourneyData(request.lang), request);
  }
}

// The helper's brain: picks the FAQ item for a question (typed or tapped), fills in the
// graduate's own facts and suggests what to ask next, in the request's language (the data
// passed in must be in that language). On the English site a question typed in Arabic still
// finds its answer. Plain TypeScript, so the route and the page's offline fallback give the
// same answer. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
import type { JourneyData } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { findGraduate, pickTodayStation } from "@/engine";
import { defaultLanguage } from "@/i18n/language";
import type { AskRequest, AskResponse } from "./ask-contract";
import { fillAnswer } from "./fill-answer";
import { type FaqItem, findBestItem, itemsForGender, type MatchContext } from "./match-question";
import { readFacts } from "./personal-facts";
import { suggestQuestions } from "./suggest-questions";

/** The best item for a typed question; outside Arabic, an Arabic question is matched too. */
function findTypedItem(items: FaqItem[], request: AskRequest, context: MatchContext) {
  const question = request.question ?? "";
  const found = findBestItem(items, question, context);
  if (found || (request.lang ?? defaultLanguage) === defaultLanguage) return found;
  const inArabic = findBestItem(getJourneyData(defaultLanguage).faq.items, question, context);
  return items.find((item) => item.id === inArabic?.id) ?? null;
}

export function answerQuestion(data: JourneyData, request: AskRequest): AskResponse {
  const { profile } = request;
  const language = request.lang ?? defaultLanguage;
  const gender = profile?.gender ?? null;
  const todayStationId = pickTodayStation(data.stations, request.now).id;
  const items = data.faq.items;

  const item = request.questionId
    ? (itemsForGender(items, gender).find((candidate) => candidate.id === request.questionId) ??
      null)
    : findTypedItem(items, request, { gender, todayStationId });
  const suggestions = suggestQuestions(items, {
    gender,
    todayStationId,
    answered: item,
    alreadyAsked: request.alreadyAsked ?? [],
  });

  if (!item) {
    return {
      answer: null,
      questionId: null,
      question: null,
      stationId: null,
      stationTitle: null,
      suggestions,
    };
  }

  const station = data.stations.find((candidate) => candidate.id === item.stationId) ?? null;
  const graduate = profile ? findGraduate(data, profile) : null;
  return {
    answer: fillAnswer(item.answer, readFacts({ data, profile, graduate, station, language })),
    questionId: item.id,
    question: item.question,
    stationId: item.stationId,
    stationTitle: station?.title ?? null,
    suggestions,
  };
}

// The helper's brain: picks the FAQ item for a question (typed or tapped), fills in the
// graduate's own facts and suggests what to ask next. Plain TypeScript, so the route and the
// page's offline fallback give the same answer. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
import type { JourneyData } from "@/contracts/domain";
import { findGraduate, pickTodayStation } from "@/engine";
import type { AskRequest, AskResponse } from "./ask-contract";
import { fillAnswer } from "./fill-answer";
import { findBestItem, itemsForGender } from "./match-question";
import { readFacts } from "./personal-facts";
import { suggestQuestions } from "./suggest-questions";

export function answerQuestion(data: JourneyData, request: AskRequest): AskResponse {
  const { profile } = request;
  const gender = profile?.gender ?? null;
  const todayStationId = pickTodayStation(data.stations, request.now).id;
  const items = data.faq.items;

  const item = request.questionId
    ? (itemsForGender(items, gender).find((candidate) => candidate.id === request.questionId) ??
      null)
    : findBestItem(items, request.question ?? "", { gender, todayStationId });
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
    answer: fillAnswer(item.answer, readFacts({ data, profile, graduate, station })),
    questionId: item.id,
    question: item.question,
    stationId: item.stationId,
    stationTitle: station?.title ?? null,
    suggestions,
  };
}

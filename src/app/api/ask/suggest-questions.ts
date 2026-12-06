// Suggested questions shown as tap chips: first the questions of the station in focus (the one
// just answered, or today's station), then the rest in the order of data/faq.json. Questions
// already answered in the conversation are left out.
// Feature 31. Owner: stream 9 (helper, live mode and prayer).
import type { Gender } from "@/contracts/domain";
import type { SuggestedQuestion } from "./ask-contract";
import { type FaqItem, itemsForGender } from "./match-question";

export interface SuggestionContext {
  gender: Gender | null;
  todayStationId: string | null;
  answered: FaqItem | null;
  alreadyAsked: string[];
}

export const suggestionCount = 4;

export function suggestQuestions(
  items: FaqItem[],
  { gender, todayStationId, answered, alreadyAsked }: SuggestionContext,
): SuggestedQuestion[] {
  const left = new Set([...alreadyAsked, answered?.id]);
  const candidates = itemsForGender(items, gender).filter((item) => !left.has(item.id));
  const focusStationIds = [answered?.stationId, todayStationId];
  const ranked = [
    ...focusStationIds.flatMap((stationId) =>
      candidates.filter((item) => item.stationId === stationId),
    ),
    ...candidates,
  ];
  const unique = [...new Map(ranked.map((item) => [item.id, item])).values()];
  return unique.slice(0, suggestionCount).map((item) => ({ id: item.id, question: item.question }));
}

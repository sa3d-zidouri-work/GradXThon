// Finds the FAQ item that best fits a typed question: each keyword found in the question adds
// its length to the item's score (longer keywords are more specific), and on a tie the item
// for today's station wins. Feature 31. Owner: stream 9 (helper, live mode and prayer).
import type { FaqFile } from "@/contracts/data-files";
import type { Gender } from "@/contracts/domain";
import { keywordStem, normalizeArabic, wordForms } from "./arabic-text";

export type FaqItem = FaqFile["items"][number];

export interface MatchContext {
  gender: Gender | null;
  todayStationId: string | null;
}

/** A typed question that is exactly an FAQ question always picks that item. */
const exactQuestionBonus = 1000;

/** Shared items plus the ones written for this graduate's gender. */
export function itemsForGender(items: FaqItem[], gender: Gender | null): FaqItem[] {
  return items.filter((item) => !item.forGender || !gender || item.forGender === gender);
}

function keywordFound(keyword: string, questionText: string, questionWords: string[]): boolean {
  const normalized = normalizeArabic(keyword);
  if (normalized.includes(" ")) return questionText.includes(normalized);
  const stem = keywordStem(normalized);
  if (stem.length <= 2) return questionWords.includes(stem);
  return questionWords.some((word) => word.startsWith(stem));
}

export function scoreItem(item: FaqItem, question: string): number {
  const questionText = normalizeArabic(question);
  const questionWords = questionText.split(" ").flatMap(wordForms);
  const keywordScore = item.keywords
    .filter((keyword) => keywordFound(keyword, questionText, questionWords))
    .reduce((total, keyword) => total + normalizeArabic(keyword).length, 0);
  const isExactQuestion = normalizeArabic(item.question) === questionText;
  return keywordScore + (isExactQuestion ? exactQuestionBonus : 0);
}

/** The best item for the question, or null when no keyword matches at all. */
export function findBestItem(
  items: FaqItem[],
  question: string,
  context: MatchContext,
): FaqItem | null {
  let best: FaqItem | null = null;
  let bestScore = 0;
  for (const item of itemsForGender(items, context.gender)) {
    const score = scoreItem(item, question);
    const winsTie =
      score === bestScore &&
      item.stationId === context.todayStationId &&
      best?.stationId !== context.todayStationId;
    if (score > 0 && (score > bestScore || winsTie)) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}

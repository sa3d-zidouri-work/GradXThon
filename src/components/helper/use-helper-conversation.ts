// The helper's conversation state: the messages so far, the suggested questions and whether
// an answer is on its way. Questions go out with the chosen language, and the suggestions come
// from the FAQ in that language. Feature 31. Owner: stream 9 (helper, live mode and prayer).
"use client";

import { useRef, useState } from "react";
import type { SuggestedQuestion } from "@/app/api/ask/ask-contract";
import { suggestQuestions } from "@/app/api/ask/suggest-questions";
import type { Profile } from "@/contracts/domain";
import { pickTodayStation } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { askHelper } from "./ask-helper";
import type { ConversationMessage } from "./HelperMessage";

export function useHelperConversation(profile: Profile, now: number) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const nextMessageId = useRef(1);
  const alreadyAsked = useRef<string[]>([]);
  const [answers, setAnswers] = useState<ConversationMessage[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestedQuestion[]>(() =>
    suggestQuestions(data.faq.items, {
      gender: profile.gender,
      todayStationId: pickTodayStation(data.stations, now).id,
      answered: null,
      alreadyAsked: [],
    }),
  );
  const [isWaiting, setIsWaiting] = useState(false);
  const welcome: ConversationMessage = {
    id: 0,
    from: "helper",
    text: profile.name ? t("helper.welcomeNamed", { name: profile.name }) : t("helper.welcome"),
    station: null,
  };

  function addMessage(message: Omit<ConversationMessage, "id">) {
    const id = nextMessageId.current++;
    setAnswers((previous) => [...previous, { ...message, id }]);
  }

  /** Asks a typed question, or a tapped suggestion by its id. */
  async function ask(question: { text: string; questionId?: string }) {
    addMessage({ from: "graduate", text: question.text, station: null });
    setIsWaiting(true);
    const response = await askHelper({
      question: question.questionId ? undefined : question.text,
      questionId: question.questionId,
      alreadyAsked: alreadyAsked.current,
      profile,
      now,
      lang: language,
    });
    setIsWaiting(false);
    if (response.questionId) alreadyAsked.current.push(response.questionId);
    // With no answer, today's station is still one tap away, so no question is a dead end.
    const today = pickTodayStation(data.stations, now);
    const station =
      response.stationId && response.stationTitle
        ? { id: response.stationId, title: response.stationTitle }
        : response.answer
          ? null
          : { id: today.id, title: today.title };
    addMessage({ from: "helper", text: response.answer ?? t("helper.noAnswer"), station });
    setSuggestions(response.suggestions);
  }

  return { messages: [welcome, ...answers], suggestions, isWaiting, ask };
}

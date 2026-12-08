// Ask by voice: the phone's own speech recognition, in Arabic or English as the site is,
// turns speech into a question. Shown only on browsers that offer it. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { useRef, useState } from "react";
import type { Language } from "@/i18n/language";
import { useLanguage, useT } from "@/i18n/use-t";

/** The speech recognition language for each site language. */
const listeningLanguage: Record<Language, string> = { ar: "ar-SA", en: "en-GB" };

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function findSpeechRecognition(): SpeechRecognitionConstructor | null {
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

interface VoiceQuestionButtonProps {
  onHeard: (question: string) => void;
  disabled: boolean;
}

export function VoiceQuestionButton({ onHeard, disabled }: VoiceQuestionButtonProps) {
  const language = useLanguage();
  const t = useT();
  const [isListening, setIsListening] = useState(false);
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const SpeechRecognition = findSpeechRecognition();
  if (!SpeechRecognition) return null;

  const toggleListening = () => {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    const listener = new SpeechRecognition();
    listener.lang = listeningLanguage[language];
    listener.interimResults = false;
    listener.maxAlternatives = 1;
    listener.onresult = (event) => {
      const heard = event.results[0]?.[0]?.transcript.trim();
      if (heard) onHeard(heard);
    };
    listener.onend = () => {
      recognition.current = null;
      setIsListening(false);
    };
    recognition.current = listener;
    setIsListening(true);
    listener.start();
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={toggleListening}
      aria-pressed={isListening}
      aria-label={isListening ? t("helper.stopListening") : t("helper.askByVoice")}
      className={`shrink-0 rounded-full border px-3 py-2 ${
        isListening ? "animate-pulse border-brand bg-brand text-on-brand" : "border-line text-brand"
      }`}
    >
      🎙
    </button>
  );
}

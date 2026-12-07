// Suggested questions as tap chips under the helper's conversation. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import type { SuggestedQuestion } from "@/app/api/ask/ask-contract";
import { useT } from "@/i18n/use-t";

interface SuggestedQuestionsProps {
  suggestions: SuggestedQuestion[];
  onPick: (suggestion: SuggestedQuestion) => void;
  disabled: boolean;
}

export function SuggestedQuestions({ suggestions, onPick, disabled }: SuggestedQuestionsProps) {
  const t = useT();
  if (suggestions.length === 0) return null;
  return (
    <ul
      aria-label={t("helper.suggestedQuestions")}
      className="flex shrink-0 gap-2 overflow-x-auto py-1 sm:flex-wrap"
    >
      {suggestions.map((suggestion) => (
        <li key={suggestion.id} className="shrink-0">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(suggestion)}
            className="rounded-full border border-brand/60 px-3 py-1 text-sm pointer-coarse:min-h-10 whitespace-nowrap text-brand transition-colors hover:bg-brand/10 disabled:opacity-50"
          >
            {suggestion.question}
          </button>
        </li>
      ))}
    </ul>
  );
}

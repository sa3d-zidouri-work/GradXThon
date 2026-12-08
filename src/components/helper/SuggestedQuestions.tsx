// Suggested questions as tap chips under the helper's conversation; they wrap onto new lines
// so none runs off a phone screen. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import type { SuggestedQuestion } from "@/app/api/ask/ask-contract";

interface SuggestedQuestionsProps {
  suggestions: SuggestedQuestion[];
  onPick: (suggestion: SuggestedQuestion) => void;
  disabled: boolean;
}

export function SuggestedQuestions({ suggestions, onPick, disabled }: SuggestedQuestionsProps) {
  if (suggestions.length === 0) return null;
  return (
    <ul aria-label="أسئلة مقترحة" className="flex shrink-0 flex-wrap gap-2 py-1">
      {suggestions.map((suggestion) => (
        <li key={suggestion.id} className="max-w-full">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(suggestion)}
            className="rounded-full border border-brand/60 px-3 py-1 text-start text-sm text-brand transition-colors pointer-coarse:min-h-10 hover:bg-brand/10 disabled:opacity-50"
          >
            {suggestion.question}
          </button>
        </li>
      ))}
    </ul>
  );
}

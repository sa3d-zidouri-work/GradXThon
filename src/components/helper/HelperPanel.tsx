// The helper's chat sheet: the conversation, suggested questions, and a box to type or speak
// a question. Every answer can jump to its station. Below md it is a full-width bottom sheet;
// from md a floating panel on the side the helper's button sits. In Arabic and English.
// Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { motion } from "motion/react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { bringStationIntoView, isOneColumn } from "@/components/shell/station-view";
import type { Profile } from "@/contracts/domain";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { HelperMessage } from "./HelperMessage";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { useHelperConversation } from "./use-helper-conversation";
import { VoiceQuestionButton } from "./VoiceQuestionButton";

interface HelperPanelProps {
  profile: Profile;
  now: number;
  onClose: () => void;
}

export function HelperPanel({ profile, now, onClose }: HelperPanelProps) {
  const { messages, suggestions, isWaiting, ask } = useHelperConversation(profile, now);
  const t = useT();
  const selectStation = useJourneyStore((state) => state.selectStation);
  const easyRead = useJourneyStore((state) => state.easyRead);
  const [draft, setDraft] = useState("");
  const dialog = useRef<HTMLDivElement>(null);
  const conversationEnd = useRef<HTMLLIElement>(null);

  useEffect(() => {
    dialog.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  useEffect(() => {
    conversationEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isWaiting]);

  function sendDraft(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isWaiting) return;
    setDraft("");
    void ask({ text });
  }

  function openStation(stationId: string) {
    selectStation(stationId);
    onClose();
    if (isOneColumn()) bringStationIntoView();
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-0 z-40 bg-black/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="helper-title"
        tabIndex={-1}
        initial={{ y: 48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 48, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col gap-3 rounded-t-2xl border-t border-line bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl outline-none md:inset-x-auto md:end-4 md:bottom-4 md:w-[26rem] md:rounded-2xl md:border md:pb-4 lg:start-4 lg:end-auto ${
          easyRead ? "text-lg" : ""
        }`}
      >
        <header className="flex shrink-0 items-start justify-between gap-2">
          <div>
            <h2 id="helper-title" className="text-lg font-bold">
              {t("helper.title")}
            </h2>
            <p className="text-xs text-ink-quiet">{t("helper.subtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("helper.close")}
            className="flex size-10 items-center justify-center rounded-full text-xl text-ink-quiet hover:bg-subtle hover:text-ink"
          >
            ×
          </button>
        </header>

        <ol aria-live="polite" className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto">
          {messages.map((message) => (
            <HelperMessage key={message.id} message={message} onOpenStation={openStation} />
          ))}
          {isWaiting && (
            <li
              className="self-start animate-pulse text-ink-quiet"
              aria-label={t("helper.writingAnswer")}
            >
              …
            </li>
          )}
          <li ref={conversationEnd} aria-hidden />
        </ol>

        <SuggestedQuestions
          suggestions={suggestions}
          disabled={isWaiting}
          onPick={(suggestion) =>
            void ask({ text: suggestion.question, questionId: suggestion.id })
          }
        />

        <form onSubmit={sendDraft} className="flex shrink-0 gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label={t("helper.questionLabel")}
            placeholder={t("helper.questionExample")}
            maxLength={300}
            className="min-w-0 flex-1 rounded-full border border-line bg-page px-4 py-2"
          />
          <VoiceQuestionButton disabled={isWaiting} onHeard={(text) => void ask({ text })} />
          <button
            type="submit"
            disabled={isWaiting || draft.trim() === ""}
            className="shrink-0 rounded-full bg-brand px-4 py-2 font-bold text-on-brand disabled:opacity-50"
          >
            {t("helper.ask")}
          </button>
        </form>
      </motion.div>
    </>
  );
}

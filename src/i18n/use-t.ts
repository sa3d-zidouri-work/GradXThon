// React hooks for the chosen language: useLanguage() gives "ar" or "en", useT() gives a
// function that looks up a screen text. While the page hydrates they answer Arabic, the
// language the server rendered, so the first render always matches; the saved language
// follows a moment later. Requirement: the whole site in Arabic and English.
// Owner: integration.
"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useJourneyStore } from "@/state/journey-store";
import { defaultLanguage, type Language } from "./language";
import type { MessageKey } from "./messages";
import { translate, type MessageValues } from "./translate";

const neverChanges = () => () => {};

/** False while the server renders and the page hydrates, true afterwards. */
function useIsHydrated(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}

export function useLanguage(): Language {
  const saved = useJourneyStore((state) => state.language);
  return useIsHydrated() ? saved : defaultLanguage;
}

export type Translator = (key: MessageKey, values?: MessageValues) => string;

/** const t = useT(); t("shell.greeting", { name }) */
export function useT(): Translator {
  const language = useLanguage();
  return useCallback((key, values) => translate(language, key, values), [language]);
}

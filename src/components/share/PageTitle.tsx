// Keeps the browser tab's title in the chosen language. The page's static metadata gives the
// Arabic title (the default language, which the server renders); this swaps it once the saved
// language is known, and puts it back if the metadata writes the title again after hydration.
// Used by the family and ticket pages. Requirement: the whole site in Arabic and English.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect } from "react";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/use-t";

export function PageTitle({ titleKey }: { titleKey: MessageKey }) {
  const title = useT()(titleKey);
  useEffect(() => {
    const keepTitle = () => {
      if (document.title !== title) document.title = title;
    };
    keepTitle();
    const observer = new MutationObserver(keepTitle);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [title]);
  return null;
}

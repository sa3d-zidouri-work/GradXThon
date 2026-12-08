// Keeps the browser tab's title in the chosen language. A page's static metadata gives the
// Arabic title (the default language, which the server renders); this swaps it once the saved
// language is known, and puts it back if the metadata writes the title again after hydration.
// Used by the main, family, ticket, parts and photos pages. Requirement: the whole site in Arabic and
// English. Owner: integration.
"use client";

import { useEffect } from "react";
import type { MessageKey } from "@/i18n/messages";
import type { MessageValues } from "@/i18n/translate";
import { useT } from "@/i18n/use-t";

export function PageTitle({ titleKey, values }: { titleKey: MessageKey; values?: MessageValues }) {
  const title = useT()(titleKey, values);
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

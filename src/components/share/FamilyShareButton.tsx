// "Send to my family": a link to the family page with the guest gate, the timing, where the
// graduate sits and their moment on stage. Uses the share sheet, or copies the link, or shows
// the link to press and hold when the browser allows neither. The message and the family page
// follow the chosen language.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import type { Profile } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { journeyLinkQuery } from "./share-link";

export function FamilyShareButton({ profile }: { profile: Profile }) {
  const [copied, setCopied] = useState(false);
  const [linkToShow, setLinkToShow] = useState<string | null>(null);
  const language = useLanguage();
  const t = useT();

  const shareWithFamily = async () => {
    const url = `${window.location.origin}/family?${journeyLinkQuery({ profile, language })}`;
    const text = t("share.familyShareText");
    if (navigator.share) {
      try {
        await navigator.share({ title: t("share.familyShareTitle"), text, url });
        return;
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
    } catch {
      setLinkToShow(url);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        className="rounded border border-brand px-4 py-2 text-brand"
        onClick={shareWithFamily}
      >
        {copied ? t("share.familyLinkCopied") : t("share.familyShareButton")}
      </button>
      {linkToShow && (
        <p className="text-sm text-ink-quiet">
          {t("share.pressToCopy")}{" "}
          <a href={linkToShow} className="break-all text-brand underline" dir="ltr">
            {linkToShow}
          </a>
        </p>
      )}
    </div>
  );
}

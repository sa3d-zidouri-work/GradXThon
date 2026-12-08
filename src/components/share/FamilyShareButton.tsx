// "Send to my family": a link to the family page with the guest gate, the timing, where the
// graduate sits and their moment on stage. Uses the share sheet, or copies the link, or shows
// the link to press and hold when the browser allows neither.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import { secondaryButton } from "@/components/cards/button-styles";
import type { Profile } from "@/contracts/domain";
import { journeyLinkQuery } from "./share-link";

export function FamilyShareButton({ profile }: { profile: Profile }) {
  const [copied, setCopied] = useState(false);
  const [linkToShow, setLinkToShow] = useState<string | null>(null);

  const shareWithFamily = async () => {
    const url = `${window.location.origin}/family?${journeyLinkQuery({ profile })}`;
    const text = "حفل تخرجي: بوابتكم وموعدكم ومكان جلوسي، كلها في هذا الرابط.";
    if (navigator.share) {
      try {
        await navigator.share({ title: "حفل تخرجي", text, url });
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
      <button type="button" className={secondaryButton} onClick={shareWithFamily}>
        {copied ? "نُسخ الرابط، أرسله إلى عائلتك" : "أرسل دليل الحفل إلى عائلتك"}
      </button>
      {linkToShow && (
        <p className="text-sm text-ink-quiet">
          اضغط مطولًا على الرابط لنسخه:{" "}
          <a href={linkToShow} className="break-all text-brand underline" dir="ltr">
            {linkToShow}
          </a>
        </p>
      )}
    </div>
  );
}

// Before ceremony night: tells the family that this page will follow their graduate live,
// and lets them play a short preview of the minutes around the turn on stage, in Arabic or
// English. Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing
// and offline).
"use client";

import { useT } from "@/i18n/use-t";

interface CompanionTeaserProps {
  who: string;
  isFemale: boolean;
  /** Missing when the line-up has no turn for this graduate: there is nothing to preview. */
  onPreview?: () => void;
}

export function CompanionTeaser({ who, isFemale, onPreview }: CompanionTeaserProps) {
  const t = useT();
  return (
    <section
      aria-label={t("share.teaserLabel")}
      className="flex flex-col gap-2 rounded-lg border border-brand/50 bg-card p-4"
    >
      <h2 className="text-lg font-bold text-brand">{t("share.teaserTitle", { who })}</h2>
      <p>{t(isFemale ? "share.teaserTextFemale" : "share.teaserTextMale", { who })}</p>
      <p className="text-sm text-ink-quiet">{t("share.teaserKeepOpen")}</p>
      {onPreview && (
        <button
          type="button"
          onClick={onPreview}
          className="min-h-11 w-fit rounded-full bg-brand px-5 py-2 font-bold text-on-brand"
        >
          {t("share.teaserPreview")}
        </button>
      )}
    </section>
  );
}

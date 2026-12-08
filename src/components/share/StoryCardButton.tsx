// "Share my story card": draws the card with the graduate's name, college and countdown,
// then opens the share sheet (Snapchat, WhatsApp status) or downloads the picture. The card
// and its words follow the chosen language.
// Feature 26 (story card). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import { secondaryButton } from "@/components/cards/button-styles";
import type { Profile } from "@/contracts/domain";
import { findCollege, getCountdown } from "@/engine";
import { directionOf, localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { shareOrDownload } from "./save-or-share";
import { drawStoryCard } from "./story-card";
import { storyHeadline } from "./story-text";

export function StoryCardButton({ profile, now }: { profile: Profile; now: number }) {
  const [isDrawing, setIsDrawing] = useState(false);
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const { meta } = data;
  const { batch } = meta;

  const shareStoryCard = async () => {
    setIsDrawing(true);
    const college = findCollege(data, profile.collegeCode);
    const countdown = getCountdown(meta.ceremonyStartsAt, now);
    const graduateOfClass =
      profile.gender === "female" ? "share.graduateOfClassFemale" : "share.graduateOfClassMale";
    try {
      const picture = await drawStoryCard({
        batchLabel: t("share.classLabel", { batch }),
        name: profile.name ?? t(graduateOfClass, { batch }),
        collegeName: college?.name ?? "",
        collegeColor: college?.color ?? "#2a3354",
        headline: storyHeadline(countdown.days, countdown.isOver, language),
        dateLine: formatInZone(
          meta.ceremonyStartsAt,
          meta.timeZone,
          { dateStyle: "full", timeStyle: "short" },
          localeOf(language),
        ),
        venue: meta.venue,
        footer: t("share.storyFooter", { host: window.location.host }),
        direction: directionOf(language),
      });
      const file = new File([picture], `class-${batch}-story.png`, { type: "image/png" });
      await shareOrDownload(file, t("share.classLabel", { batch }));
    } finally {
      setIsDrawing(false);
    }
  };

  return (
    <button type="button" className={secondaryButton} onClick={shareStoryCard} disabled={isDrawing}>
      {isDrawing ? t("share.storyDrawing") : t("share.storyShare")}
    </button>
  );
}

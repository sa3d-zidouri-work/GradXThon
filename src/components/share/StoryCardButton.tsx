// "Share my story card": draws the card with the graduate's name, college and countdown,
// then opens the share sheet (Snapchat, WhatsApp status) or downloads the picture.
// Feature 26 (story card). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import { secondaryButton } from "@/components/cards/button-styles";
import type { Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { findCollege, getCountdown } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { shareOrDownload } from "./save-or-share";
import { drawStoryCard } from "./story-card";
import { storyHeadline } from "./story-text";

export function StoryCardButton({ profile, now }: { profile: Profile; now: number }) {
  const [isDrawing, setIsDrawing] = useState(false);
  const data = getJourneyData();
  const { meta } = data;

  const shareStoryCard = async () => {
    setIsDrawing(true);
    const college = findCollege(data, profile.collegeCode);
    const countdown = getCountdown(meta.ceremonyStartsAt, now);
    const graduateWord = profile.gender === "female" ? "خريجة" : "خريج";
    try {
      const picture = await drawStoryCard({
        batchLabel: `الدفعة ${meta.batch}`,
        name: profile.name ?? `${graduateWord} الدفعة ${meta.batch}`,
        collegeName: college?.name ?? "",
        collegeColor: college?.color ?? "#2a3354",
        headline: storyHeadline(countdown.days, countdown.isOver),
        dateLine: formatInZone(meta.ceremonyStartsAt, meta.timeZone, {
          dateStyle: "full",
          timeStyle: "short",
        }),
        venue: meta.venue,
        footer: `رحلة الخريج · ${window.location.host}`,
      });
      const file = new File([picture], `class-${meta.batch}-story.png`, { type: "image/png" });
      await shareOrDownload(file, `الدفعة ${meta.batch}`);
    } finally {
      setIsDrawing(false);
    }
  };

  return (
    <button type="button" className={secondaryButton} onClick={shareStoryCard} disabled={isDrawing}>
      {isDrawing ? "نجهّز بطاقتك..." : "شارك بطاقة قصتي (سناب وحالة واتساب)"}
    </button>
  );
}

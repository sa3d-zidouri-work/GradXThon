// The words shown with a celebration, built from the station title, the graduate's first
// name and the batch number in the data. Feature 8 (celebration per station).
// Owner: stream 4 (moments, sharing and offline).
import type { CelebrationSize } from "./celebration-plan";

/** Under the finale, whose fireworks no organizer file shows (kept by Reval, Dec 7). */
export const fireworksNote = "الألعاب النارية إضافة من التطبيق، وليست من برنامج الحفل";

export interface CelebrationWords {
  headline: string;
  detail: string;
}

interface MessageInput {
  size: CelebrationSize;
  stationTitle: string;
  batch: number;
  name?: string;
}

export function celebrationWords({
  size,
  stationTitle,
  batch,
  name,
}: MessageInput): CelebrationWords {
  const firstName = name?.trim().split(/\s+/)[0];
  const toYou = firstName ? ` يا ${firstName}` : "";
  if (size === "finale") {
    return { headline: `مبروك التخرج${toYou}!`, detail: `دفعة ${batch} تحتفل بك الليلة` };
  }
  if (size === "big") {
    return { headline: `اليوم يومك${toYou}!`, detail: `محطة «${stationTitle}»` };
  }
  return { headline: `أحسنت${toYou}!`, detail: `أنهيت محطة «${stationTitle}»` };
}

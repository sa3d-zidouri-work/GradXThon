// The words shown with a celebration, built from the station title, the graduate's first
// name and the batch number in the data, in the chosen language (Arabic by default).
// Feature 8 (celebration per station). Owner: stream 4 (moments, sharing and offline).
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import type { CelebrationSize } from "./celebration-plan";

export interface CelebrationWords {
  headline: string;
  detail: string;
}

interface MessageInput {
  size: CelebrationSize;
  stationTitle: string;
  batch: number;
  name?: string;
  language?: Language;
}

const headlineKeys = {
  finale: { named: "moments.finaleNamed", plain: "moments.finale" },
  big: { named: "moments.bigNamed", plain: "moments.big" },
  small: { named: "moments.smallNamed", plain: "moments.small" },
} as const;

const detailKeys = {
  finale: "moments.finaleDetail",
  big: "moments.bigDetail",
  small: "moments.smallDetail",
} as const;

export function celebrationWords({
  size,
  stationTitle,
  batch,
  name,
  language = defaultLanguage,
}: MessageInput): CelebrationWords {
  const firstName = name?.trim().split(/\s+/)[0];
  const headline = firstName
    ? translate(language, headlineKeys[size].named, { name: firstName })
    : translate(language, headlineKeys[size].plain);
  return {
    headline,
    detail: translate(language, detailKeys[size], { station: stationTitle, batch }),
  };
}

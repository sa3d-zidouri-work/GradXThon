// When the stadium screens show a graduate's name: for the minute around their moment on
// stage (from the journey engine), or whenever they ask for a preview.
// Feature 45. Owner: stream 5 (3D stadium and world).
import type { Graduate, JourneyData } from "@/contracts/domain";
import { getYourMoment } from "@/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

/** Seconds before and after the stage crossing during which the screens show the name. */
const secondsBefore = 20;
const secondsAfter = 40;

export function isYourMomentNow(data: JourneyData, graduate: Graduate | null, now: number) {
  const moment = getYourMoment(data, graduate);
  if (!moment) return false;
  return (
    now >= moment.startsAt - secondsBefore * 1000 && now <= moment.startsAt + secondsAfter * 1000
  );
}

/** The words on the screens for a graduate's moment, in Arabic or English. */
export function yourMomentMessage(
  name: string,
  collegeName: string | undefined,
  language: Language = defaultLanguage,
) {
  return { title: translate(language, "three.congratulations"), name, subtitle: collegeName };
}

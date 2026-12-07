// Read-aloud for a station card in the chosen language, using the browser's own speech (no
// service, no key): builds what to say, then speaks it with an Arabic or English voice when
// the device has one. Feature 43. Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { dateLocale } from "@/components/shell/date-locale";
import { defaultLanguage, localeOf, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { formatInZone } from "@/lib/time-zone";

/** The card as one spoken text: title, question, summary, steps, what to bring, next date. */
export function stationSpeechText(
  station: StationView,
  timeZone: string,
  language: Language = defaultLanguage,
): string {
  const parts = [station.title, station.question, station.summary, ...station.steps];
  if (station.bring.length > 0) {
    const items = station.bring.join(translate(language, "cards.listJoin"));
    parts.push(translate(language, "cards.bringSpoken", { items }));
  }
  if (station.nextDeadline) {
    const when = formatInZone(
      station.nextDeadline.at,
      timeZone,
      { dateStyle: "full", timeStyle: "short" },
      dateLocale(language),
    );
    parts.push(`${station.nextDeadline.label}: ${when}`);
  }
  // Arabic ends a question with its own question mark, so it counts as an ending too.
  return parts.map((part) => (/[.!?:\u061F]$/.test(part) ? part : `${part}.`)).join(" ");
}

export function canReadAloud(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function readAloud(text: string, language: Language, onDone: () => void): void {
  const speech = window.speechSynthesis;
  speech.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = localeOf(language);
  utterance.rate = 0.95;
  const voice = speech.getVoices().find((each) => each.lang.toLowerCase().startsWith(language));
  if (voice) utterance.voice = voice;
  utterance.onend = onDone;
  utterance.onerror = onDone;
  speech.speak(utterance);
}

export function stopReading(): void {
  if (canReadAloud()) window.speechSynthesis.cancel();
}

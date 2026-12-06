// Arabic read-aloud for a station card, using the browser's own speech (no service, no key):
// builds what to say, then speaks it with an Arabic voice when the device has one.
// Feature 43. Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { formatInZone } from "@/lib/time-zone";

/** The card as one spoken text: title, question, summary, steps, what to bring, next date. */
export function stationSpeechText(station: StationView, timeZone: string): string {
  const parts = [station.title, station.question, station.summary, ...station.steps];
  if (station.bring.length > 0) parts.push(`أحضر معك: ${station.bring.join("، ")}`);
  if (station.nextDeadline) {
    const when = formatInZone(station.nextDeadline.at, timeZone, {
      dateStyle: "full",
      timeStyle: "short",
    });
    parts.push(`${station.nextDeadline.label}: ${when}`);
  }
  return parts.map((part) => (/[.!?؟:]$/.test(part) ? part : `${part}.`)).join(" ");
}

export function canReadAloud(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function readAloud(text: string, onDone: () => void): void {
  const speech = window.speechSynthesis;
  speech.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-SA";
  utterance.rate = 0.95;
  const arabicVoice = speech.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("ar"));
  if (arabicVoice) utterance.voice = arabicVoice;
  utterance.onend = onDone;
  utterance.onerror = onDone;
  speech.speak(utterance);
}

export function stopReading(): void {
  if (canReadAloud()) window.speechSynthesis.cancel();
}

// The voice that greets the graduate by name in the opening, using the browser's own speech
// (no service, no key), in the chosen language. Arabic only speaks with a real Arabic voice: a
// phone without one stays silent rather than reading Arabic badly. English speaks as en-GB,
// with a British voice when the phone has one. Feature 34. Owner: stream 8.
import type { Language } from "@/i18n/language";

const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/**
 * Some phones (iPhone) only speak later if speech was started while the tap was fresh, so
 * this says nothing, quietly, right after the tap that opened the journey.
 */
export function wakeVoice(): void {
  if (!canSpeak()) return;
  const silence = new SpeechSynthesisUtterance(" ");
  silence.volume = 0;
  window.speechSynthesis.speak(silence);
}

/** The phone's voice for the language: en-GB first for English, any Arabic voice for Arabic. */
function pickVoice(language: Language): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const speaks = (prefix: string) =>
    voices.find((option) => option.lang.toLowerCase().replace("_", "-").startsWith(prefix));
  return language === "ar" ? speaks("ar") : (speaks("en-gb") ?? speaks("en"));
}

export function sayWelcome(text: string, language: Language): void {
  if (!canSpeak()) return;
  const voice = pickVoice(language);
  if (!voice && language === "ar") return;
  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = language === "ar" && voice ? voice.lang : "en-GB";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

export function hushVoice(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

// The voice that greets the graduate by name in the opening, using the browser's own speech
// (no service, no key). It only speaks with a real Arabic voice: a phone without one stays
// silent rather than reading Arabic badly. Feature 34. Owner: stream 8.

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

export function sayWelcome(text: string): void {
  if (!canSpeak()) return;
  const speech = window.speechSynthesis;
  const voice = speech.getVoices().find((option) => option.lang.toLowerCase().startsWith("ar"));
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.92;
  speech.speak(utterance);
}

export function hushVoice(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

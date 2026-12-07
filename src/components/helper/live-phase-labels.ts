// The names of the ceremony-night phases in Arabic and English, for the live banner
// (feature 42). Owner: stream 9 (helper, live mode and prayer).
import type { LivePhase } from "@/contracts/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";

export const livePhaseKeys: Record<LivePhase, MessageKey> = {
  before: "helper.phaseBefore",
  "gates-open": "helper.phaseGatesOpen",
  seated: "helper.phaseSeated",
  speeches: "helper.phaseSpeeches",
  procession: "helper.phaseProcession",
  exit: "helper.phaseExit",
  after: "helper.phaseAfter",
};

/** Short names that let the whole night fit on one row of a phone screen. */
export const livePhaseShortKeys: Record<LivePhase, MessageKey> = {
  before: "helper.shortBefore",
  "gates-open": "helper.shortGatesOpen",
  seated: "helper.shortSeated",
  speeches: "helper.shortSpeeches",
  procession: "helper.shortProcession",
  exit: "helper.shortExit",
  after: "helper.shortAfter",
};

export function livePhaseLabel(language: Language, phase: LivePhase): string {
  return translate(language, livePhaseKeys[phase]);
}

/** The Arabic names, for callers that do not pass a language yet. */
export const livePhaseLabels = Object.fromEntries(
  Object.keys(livePhaseKeys).map((phase) => [
    phase,
    livePhaseLabel(defaultLanguage, phase as LivePhase),
  ]),
) as Record<LivePhase, string>;

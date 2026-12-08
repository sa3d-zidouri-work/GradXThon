// Small wording rules for the station cards, in the chosen language: the status names, the
// names of changed fields and how invitations are counted. Arabic is the default for callers
// that do not pass a language. Features 4 and 48. Owner: stream 3 (app shell and cards).
import type { StationStatus } from "@/contracts/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";

const statusKeys: Record<StationStatus, MessageKey> = {
  done: "cards.statusDone",
  open: "cards.statusOpen",
  upcoming: "cards.statusUpcoming",
};

export function statusLabel(status: StationStatus, language: Language = defaultLanguage): string {
  return translate(language, statusKeys[status]);
}

/** Names for the fields the engine reports as changed (feature 48); unknown ones show as is. */
export const changedFieldKeys: Record<string, MessageKey> = {
  title: "cards.fieldTitle",
  summary: "cards.fieldSummary",
  steps: "cards.fieldSteps",
  opensAt: "cards.fieldOpensAt",
  closesAt: "cards.fieldClosesAt",
  location: "cards.fieldLocation",
  bring: "cards.fieldBring",
  rules: "cards.fieldRules",
  nextDeadline: "cards.fieldNextDeadline",
  detailsByGender: "cards.fieldDetails",
  links: "cards.fieldLinks",
  note: "cards.fieldNote",
};

const invitationKeys: Record<Intl.LDMLPluralRule, MessageKey> = {
  zero: "cards.invitationsZero",
  one: "cards.invitationsOne",
  two: "cards.invitationsTwo",
  few: "cards.invitationsFew",
  many: "cards.invitationsMany",
  other: "cards.invitationsMany",
};

/**
 * Invitations counted the way people say them: in Arabic "one invitation", "two invitations",
 * "3 invitations" and "11 invitation" each take their own form; English has one and many.
 */
export function invitationCount(count: number, language: Language = defaultLanguage): string {
  const form = new Intl.PluralRules(language).select(count);
  return translate(language, invitationKeys[form], { count });
}

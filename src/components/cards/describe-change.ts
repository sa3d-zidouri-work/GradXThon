// Turns an engine change ("detailsByGender.male.location", "closesAt" as epoch digits) into
// words a graduate reads: a field name in the chosen language and dates written out.
// Feature 48. Owner: stream 3 (app shell and cards).
import type { DataChange } from "@/contracts/engine";
import { dateLocale } from "@/components/shell/date-locale";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { formatInZone } from "@/lib/time-zone";
import { changedFieldKeys } from "./card-text";
import { detailLabel } from "./detail-labels";

export interface ChangeInWords {
  label: string;
  before: string;
  after: string;
}

const epochDigits = /^\d{12,}$/;

export function describeChange(
  change: DataChange,
  timeZone: string,
  language: Language = defaultLanguage,
): ChangeInWords {
  const path = change.field.split(".");
  const fieldKey = changedFieldKeys[path[0]];
  const label =
    detailLabel(path[path.length - 1], language) ??
    (fieldKey ? translate(language, fieldKey) : change.field);
  const inWords = (value: string) =>
    epochDigits.test(value)
      ? formatInZone(
          Number(value),
          timeZone,
          { dateStyle: "medium", timeStyle: "short" },
          dateLocale(language),
        )
      : value;
  return { label, before: inWords(change.before), after: inWords(change.after) };
}

// Arabic labels and small wording rules for the station cards, kept in one place.
// Features 4 and 48. Owner: stream 3 (app shell and cards).
import type { StationStatus } from "@/contracts/engine";

export const statusLabels: Record<StationStatus, string> = {
  done: "انتهت",
  open: "مفتوحة الآن",
  upcoming: "قادمة",
};

/** Names for the fields the engine reports as changed (feature 48); unknown ones show as is. */
export const changedFieldLabels: Record<string, string> = {
  title: "العنوان",
  summary: "الوصف",
  steps: "الخطوات",
  opensAt: "موعد الفتح",
  closesAt: "موعد الإغلاق",
  location: "المكان",
  bring: "ما تحضره",
  rules: "التعليمات",
  nextDeadline: "الموعد القادم",
  detailsByGender: "التفاصيل",
  links: "الروابط",
  note: "الملاحظة",
};

const pluralRules = new Intl.PluralRules("ar");

/** "دعوة واحدة"، "دعوتان"، "3 دعوات"، "11 دعوة": Arabic counts the way people say them. */
export function invitationCount(count: number): string {
  switch (pluralRules.select(count)) {
    case "zero":
      return "لا دعوات";
    case "one":
      return "دعوة واحدة";
    case "two":
      return "دعوتان";
    case "few":
      return `${count} دعوات`;
    default:
      return `${count} دعوة`;
  }
}

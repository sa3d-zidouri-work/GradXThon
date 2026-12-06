// Arabic names of the ceremony-night phases, for the live banner (feature 42).
// Owner: stream 9 (helper, live mode and prayer).
import type { LivePhase } from "@/contracts/engine";

export const livePhaseLabels: Record<LivePhase, string> = {
  before: "قبل الحفل",
  "gates-open": "البوابات مفتوحة",
  seated: "الجلوس في الاستاد",
  speeches: "الافتتاح والكلمات",
  procession: "مسيرة التخرج",
  exit: "الخروج واللقاء",
  after: "انتهى الحفل",
};

/** Short names that let the whole night fit on one row of a phone screen. */
export const livePhaseShortLabels: Record<LivePhase, string> = {
  before: "قبل",
  "gates-open": "البوابات",
  seated: "الجلوس",
  speeches: "الافتتاح",
  procession: "المسيرة",
  exit: "الخروج",
  after: "بعد",
};

// The keyword match: every FAQ question finds its own answer, and everyday Gulf phrasing
// lands on the right one.
import { describe, expect, it } from "vitest";
import { findBestItem } from "@/app/api/ask/match-question";
import { getJourneyData } from "@/data";

const items = getJourneyData().faq.items;
const asMan = { gender: "male" as const, todayStationId: null };
const asWoman = { gender: "female" as const, todayStationId: null };

describe("findBestItem", () => {
  it("answers every FAQ question with its own item", () => {
    for (const item of items) {
      const context = item.forGender === "female" ? asWoman : asMan;
      expect(findBestItem(items, item.question, context)?.id, item.question).toBe(item.id);
    }
  });

  it.each([
    ["وين اوقف سيارتي؟", "parking-where"],
    ["متى البروفه", "rehearsal-when"],
    ["عندي طفل صغير ينفع يدخل؟", "kids"],
    ["كم تذكرة عندي", "invites-count"],
    ["وين بوابتي", "gate-which"],
    ["ابي اعرف مقعدي", "seat-where"],
    ["وين اركب الباص", "bus-where"],
    ["متى يبدأ الحفل", "ceremony-when"],
    ["وش الممنوع في اللبس", "dress-not-allowed"],
    ["متى أستلم الزي؟", "gown-when"],
    ["وين ألاقي الروب", "gown-where"],
    ["كم ضيف أقدر أجيب؟", "invites-count"],
    ["كم شخص أقدر أعزم؟", "invites-count"],
    ["كم عدد المدعوين؟", "invites-count"],
    ["وين الحفل؟", "ceremony-when"],
    ["متى ينتهي الحفل", "ceremony-end"],
    ["كم مدة الحفل", "ceremony-end"],
    ["وين أقعد؟", "seat-where"],
    ["هل في مواقف لذوي الإعاقة؟", "accessibility"],
    ["نسيت وين وقفت سيارتي", "bus-card"],
    ["متى أستلم الشهادة؟", "no-certificate"],
    ["وين أستلم شهادتي", "no-certificate"],
    ["متى دوري في المسيرة", "my-turn"],
  ])("understands %s", (question, expectedId) => {
    expect(findBestItem(items, question, asMan)?.id).toBe(expectedId);
  });

  it("gives each gender its own version of a shared question", () => {
    expect(findBestItem(items, "وين اتجمع؟", asMan)?.id).toBe("gather-men");
    expect(findBestItem(items, "وين اتجمع؟", asWoman)?.id).toBe("gather-women");
  });

  it("sends a question about the family's gate to the guests' gates", () => {
    expect(findBestItem(items, "أهلي من أي بوابة يدخلون؟", asMan)?.id).toBe("guest-gates");
  });

  it("answers which exit the women use with the exits, not their seats", () => {
    const englishItems = getJourneyData("en").faq.items;
    expect(findBestItem(englishItems, "Which exit do women use?", asMan)?.id).toBe("exit-which");
    expect(findBestItem(items, "من أي مخرج تخرج الخريجات؟", asMan)?.id).toBe("exit-which");
  });

  it("returns nothing when no keyword matches", () => {
    expect(findBestItem(items, "كيف الطقس في لندن", asMan)).toBeNull();
  });
});

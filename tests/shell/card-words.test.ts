// The cards' wording rules in Arabic and English: relative times, invitation counts, changed
// fields in words, the graduate's own facts and the read-aloud text.
// Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import { invitationCount } from "@/components/cards/card-text";
import { describeChange } from "@/components/cards/describe-change";
import { personalFacts } from "@/components/cards/personal-facts";
import { stationSpeechText } from "@/components/cards/read-aloud";
import { relativeTime } from "@/components/cards/relative-time";
import { getJourneyData } from "@/data";
import { getStationViews, profileFromGraduate } from "@/engine";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

describe("relativeTime", () => {
  const now = Date.UTC(2027, 3, 1, 9);

  it("counts days ahead with Latin digits", () => {
    expect(relativeTime(now + 3 * DAY, now)).toContain("3");
  });

  it("says hours ago for a moment earlier today", () => {
    expect(relativeTime(now - 2 * HOUR, now)).toContain("قبل");
  });
});

describe("invitationCount", () => {
  it("counts the way Arabic speakers do", () => {
    expect(invitationCount(1)).toBe("دعوة واحدة");
    expect(invitationCount(2)).toBe("دعوتان");
    expect(invitationCount(3)).toBe("3 دعوات");
    expect(invitationCount(11)).toBe("11 دعوة");
  });
});

describe("describeChange", () => {
  const timeZone = "Asia/Riyadh";

  it("names a gender detail by its own label", () => {
    const change = {
      stationId: "x",
      field: "detailsByGender.male.location",
      before: "أ",
      after: "ب",
    };
    expect(describeChange(change, timeZone)).toEqual({ label: "المكان", before: "أ", after: "ب" });
  });

  it("writes moments out as dates", () => {
    const at = String(Date.UTC(2027, 3, 15, 17));
    const words = describeChange(
      { stationId: "x", field: "closesAt", before: at, after: at },
      timeZone,
    );
    expect(words.label).toBe("موعد الإغلاق");
    expect(words.after).not.toBe(at);
  });
});

describe("personalFacts and read-aloud", () => {
  const data = getJourneyData();
  const graduate = data.graduates[0];
  const { timeZone } = data.meta;

  it("shows the graduate's own pickup room on the pickup station", () => {
    const facts = personalFacts("gown-pickup", graduate, timeZone);
    expect(facts.map((fact) => fact.value)).toContain(graduate.gownPickupLocation);
  });

  it("shows nothing personal when the graduate is unknown", () => {
    expect(personalFacts("gown-pickup", null, timeZone)).toEqual([]);
  });

  it("reads the title, every step and what to bring", () => {
    const views = getStationViews(data, profileFromGraduate(graduate), Date.now());
    const pickup = views.find((station) => station.bring.length > 0)!;
    const text = stationSpeechText(pickup, timeZone);
    expect(text).toContain(pickup.title);
    for (const step of pickup.steps) expect(text).toContain(step);
    expect(text).toContain(pickup.bring[0]);
  });
});

describe("the cards in English", () => {
  const now = Date.UTC(2027, 3, 1, 9);
  const timeZone = "Asia/Riyadh";

  it("says how far away a moment is in English", () => {
    expect(relativeTime(now + 3 * DAY, now, "en")).toBe("in 3 days");
    expect(relativeTime(now - 2 * HOUR, now, "en")).toBe("2 hours ago");
  });

  it("counts invitations the English way", () => {
    expect(invitationCount(1, "en")).toBe("One invitation");
    expect(invitationCount(2, "en")).toBe("2 invitations");
    expect(invitationCount(11, "en")).toBe("11 invitations");
  });

  it("names a changed field and writes its dates in English", () => {
    const at = String(Date.UTC(2027, 3, 15, 17));
    const words = describeChange(
      { stationId: "x", field: "closesAt", before: at, after: at },
      timeZone,
      "en",
    );
    expect(words.label).toBe("Closing time");
    expect(words.after).toContain("Apr");
  });
});

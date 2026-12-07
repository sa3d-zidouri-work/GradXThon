// Tests for what the graduation pass says (feature 26): a known graduate's gate and exact
// seat, a visitor's college seats instead, and a family link that opens their guide.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { passContent } from "@/components/share/pass-content";
import { readJourneyLink } from "@/components/share/share-link";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData();

describe("graduation pass", () => {
  it("shows a known graduate's name, gate and exact seat", () => {
    for (const graduate of data.graduates) {
      const pass = passContent(data, profileFromGraduate(graduate), graduate);
      expect(pass.name).toBe(graduate.name);
      expect(pass.fields).toContainEqual({ label: "البوابة", value: graduate.stadiumGate });
      expect(pass.fields).toContainEqual({
        label: "مقعدك",
        value: `صف ${graduate.seat.row} · مقعد ${graduate.seat.number}`,
      });
    }
  });

  it("shows a visitor their college's seats, not a made-up seat", () => {
    const profile = { gender: "male" as const, collegeCode: "CPG", degree: "bachelor" as const };
    const pass = passContent(data, profile, null);
    expect(pass.name).toBe(`خريج الدفعة ${data.meta.batch}`);
    expect(pass.fields.map((field) => field.label)).toEqual(["الحفل", "الوقت", "مكانك"]);
  });

  it("carries a family link that opens the same graduate", () => {
    const graduate = data.graduates[0];
    const pass = passContent(data, profileFromGraduate(graduate), graduate);
    const link = readJourneyLink(new URLSearchParams(pass.familyQuery), data);
    expect(link?.profile.graduateId).toBe(graduate.id);
  });
});

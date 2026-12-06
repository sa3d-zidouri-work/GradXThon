// Whole answers: every placeholder in data/faq.json fills in for every mock graduate, every
// answer links to a real station, and tapped suggestions answer directly.
import { describe, expect, it } from "vitest";
import { answerQuestion } from "@/app/api/ask/answer-question";
import { placeholdersIn } from "@/app/api/ask/fill-answer";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData();
const ceremonyEve = data.meta.ceremonyStartsAt - 3 * 3_600_000;

describe("answerQuestion", () => {
  it("fills every answer for every mock graduate, with nothing left blank", () => {
    for (const graduate of data.graduates) {
      const profile = profileFromGraduate(graduate);
      for (const item of data.faq.items) {
        if (item.forGender && item.forGender !== profile.gender) continue;
        const response = answerQuestion(data, { questionId: item.id, profile, now: ceremonyEve });
        expect(response.answer, item.id).not.toMatch(/[{}]|^$|: \.|،\s*\./);
      }
    }
  });

  it("fills answers for a graduate who only gave gender, college and degree", () => {
    const profile = { gender: "female" as const, collegeCode: "CCM", degree: "master" as const };
    const response = answerQuestion(data, { questionId: "seat-where", profile, now: ceremonyEve });
    expect(response.answer).toContain("في منطقة كليتك");
  });

  it("personalizes the seat answer from the graduate's own record", () => {
    const graduate = data.graduates[0];
    const profile = profileFromGraduate(graduate);
    const response = answerQuestion(data, { question: "وين مقعدي", profile, now: ceremonyEve });
    expect(response.answer).toContain(graduate.seat.zone);
    expect(response.stationId).toBe("seating");
  });

  it("only names placeholders that every answer can fill or fall back from", () => {
    const graduateOnly = ["seat", "guestTickets", "gownDay", "marchGroup", "marchOrder", "name"];
    for (const item of data.faq.items) {
      for (const placeholder of placeholdersIn(item.answer)) {
        if (graduateOnly.includes(placeholder.key)) expect(placeholder.hasFallback).toBe(true);
      }
    }
  });

  it("links every answer to a station that exists", () => {
    const stationIds = new Set(data.stations.map((station) => station.id));
    for (const item of data.faq.items) expect(stationIds).toContain(item.stationId);
  });

  it("leaves questions already asked out of the suggestions", () => {
    const profile = { gender: "male" as const, collegeCode: "CEP", degree: "bachelor" as const };
    const alreadyAsked = ["parking-where", "family-parking"];
    const response = answerQuestion(data, {
      questionId: "accessibility",
      alreadyAsked,
      profile,
      now: ceremonyEve,
    });
    const suggestedIds = response.suggestions.map((suggestion) => suggestion.id);
    expect(suggestedIds).not.toContain("accessibility");
    for (const id of alreadyAsked) expect(suggestedIds).not.toContain(id);
  });

  it("suggests today's station's questions when nothing matched", () => {
    const profile = { gender: "male" as const, collegeCode: "CEP", degree: "bachelor" as const };
    const response = answerQuestion(data, { question: "؟", profile, now: ceremonyEve });
    expect(response.answer).toBeNull();
    expect(response.suggestions).toHaveLength(4);
  });
});

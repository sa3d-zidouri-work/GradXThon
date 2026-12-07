// The share and ticket flows in English: the calendar file and its titles, the story card's
// countdown, the graduation pass, the live companion's words, links that carry the language,
// and the helper's facts. Arabic stays the default everywhere (the other tests check it).
// Requirement: the whole site in Arabic and English. Owner: stream 4 (moments, sharing and
// offline).
import { describe, expect, it } from "vitest";
import { readFacts } from "@/app/api/ask/personal-facts";
import { journeyCalendarEvents } from "@/components/share/calendar-events";
import { calendarFile } from "@/components/share/calendar-file";
import { getFamilyCompanion, getFamilyTurn } from "@/components/share/family-companion";
import { companionWords } from "@/components/share/family-companion-text";
import { passContent } from "@/components/share/pass-content";
import { journeyLinkQuery, readJourneyLink } from "@/components/share/share-link";
import { storyHeadline } from "@/components/share/story-text";
import {
  createGuestTicket,
  readTicketLink,
  ticketLinkQuery,
} from "@/components/tickets/guest-ticket";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData("en");
const graduate = data.graduates[0];
const profile = profileFromGraduate(graduate);
const { batch } = data.meta;

describe("calendar in English", () => {
  it("names the ceremony, the rehearsal and the calendar in English", () => {
    const events = journeyCalendarEvents(data, graduate, "en");
    const titles = events.map((event) => event.title);
    expect(titles).toContain(`Class ${batch} graduation ceremony`);
    expect(titles.some((title) => title.endsWith(`| Class ${batch}`))).toBe(true);
    expect(calendarFile(events, data.meta.timeZone, "https://example.org", "en")).toContain(
      "X-WR-CALNAME:Graduate Journey",
    );
  });
});

describe("story card in English", () => {
  it("counts the days down in English", () => {
    expect(storyHeadline(0, false, "en")).toBe("My graduation is tonight");
    expect(storyHeadline(1, false, "en")).toBe("One day to go until my graduation");
    expect(storyHeadline(12, false, "en")).toBe("12 days to go until my graduation");
    expect(storyHeadline(0, true, "en")).toBe("I graduated!");
  });
});

describe("graduation pass in English", () => {
  it("labels the gate and seat in English and dates the ceremony in English", () => {
    const pass = passContent(data, profile, graduate, "en");
    expect(pass.batchLabel).toBe(`Class ${batch}`);
    expect(pass.fields).toContainEqual({ label: "Gate", value: graduate.stadiumGate });
    expect(pass.fields).toContainEqual({
      label: "Your seat",
      value: `Row ${graduate.seat.row} · Seat ${graduate.seat.number}`,
    });
    expect(pass.fields[0].value).toMatch(/April/);
    expect(pass.familyQuery).toContain("l=en");
  });
});

describe("live companion in English", () => {
  it("tells the family to get the camera ready, in English", () => {
    const turn = getFamilyTurn(data, profile, graduate)!;
    const companion = getFamilyCompanion(data, profile, graduate, turn.startsAt - 60_000)!;
    const reader = { who: "your graduate", isFemale: false, graduate };
    const words = companionWords(data, companion, reader, "en");
    expect(words.headline).toBe("Get the camera ready!");
    expect(words.detail).toBe("Your graduate goes up on stage in a few moments.");
  });
});

describe("links that carry the language", () => {
  it("reads the language back, and leaves Arabic links as they were", () => {
    const query = journeyLinkQuery({ profile, language: "en" });
    expect(readJourneyLink(new URLSearchParams(query), data)?.language).toBe("en");
    expect(journeyLinkQuery({ profile, language: "ar" })).not.toContain("l=");
  });

  it("keeps an English ticket link valid", () => {
    const ticket = createGuestTicket(batch, profile, 1, "Mum");
    const query = new URLSearchParams(ticketLinkQuery(ticket, "en"));
    expect(query.get("l")).toBe("en");
    expect(readTicketLink(query, data)?.code).toBe(ticket.code);
  });
});

describe("helper facts in English", () => {
  it("words the seat in English", () => {
    const read = readFacts({ data, profile, graduate, station: null, language: "en" });
    const { zone, row, number } = graduate.seat;
    expect(read("seat")).toBe(`zone ${zone}, row ${row}, seat ${number}`);
  });
});

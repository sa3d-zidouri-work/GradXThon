// The calendar file holds every date a graduate keeps, once each, from the organizer data.
// Feature 27 (add to calendar). Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { journeyCalendarEvents } from "@/components/share/calendar-events";
import { calendarFile } from "@/components/share/calendar-file";
import { googleCalendarLink } from "@/components/share/google-calendar-link";
import { getJourneyData } from "@/data";

const data = getJourneyData();
const graduate = data.graduates[0];

describe("journey calendar events", () => {
  const events = journeyCalendarEvents(data, graduate);
  const titled = (title: string) => events.filter((event) => event.title === title);

  it("includes the rehearsal and the ceremony at the times in the data", () => {
    const ceremony = events.find((event) => event.id === "ceremony")!;
    expect(ceremony.startsAt).toBe(data.meta.ceremonyStartsAt);
    expect(ceremony.endsAt).toBeGreaterThan(ceremony.startsAt);
    const rehearsal = events.find((event) => event.id === "rehearsal")!;
    expect([rehearsal.startsAt, rehearsal.endsAt]).toEqual([
      data.meta.rehearsal.startsAt,
      data.meta.rehearsal.endsAt,
    ]);
  });

  it("adds the graduate's own gown pickup day as a whole-day event at their location", () => {
    const pickup = events.find((event) => event.id === "gown-pickup-day")!;
    expect(pickup.allDay).toBe(true);
    expect(pickup.location).toBe(graduate.gownPickupLocation);
  });

  it("leaves the pickup day out when the graduate is not known", () => {
    const anonymous = journeyCalendarEvents(data, null);
    expect(anonymous.some((event) => event.id === "gown-pickup-day")).toBe(false);
  });

  it("lists each deadline moment once, outside the rehearsal and the ceremony", () => {
    const moments = events.map((event) => event.startsAt);
    expect(new Set(moments).size).toBe(moments.length);
    expect(titled("آخر موعد لتأكيد الحضور")).toHaveLength(1);
    expect(titled("نهاية الحفل")).toHaveLength(0);
  });

  it("is sorted by date", () => {
    const starts = events.map((event) => event.startsAt);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });
});

describe("calendar file and links", () => {
  const events = journeyCalendarEvents(data, graduate);

  it("writes one VEVENT per event with a reminder on timed events", () => {
    const file = calendarFile(events, data.meta.timeZone, "https://example.com");
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(events.length);
    expect(file).toContain("BEGIN:VALARM");
    expect(file).toContain("DTSTART:20270415T170000Z");
  });

  it("builds a Google Calendar link in UTC for the ceremony", () => {
    const ceremony = events.find((event) => event.id === "ceremony")!;
    const link = new URL(googleCalendarLink(ceremony, data.meta.timeZone));
    expect(link.searchParams.get("dates")).toMatch(/^20270415T170000Z\/20270415T\d{6}Z$/);
  });

  it("uses plain dates for whole-day events", () => {
    const pickup = events.find((event) => event.allDay)!;
    const link = new URL(googleCalendarLink(pickup, data.meta.timeZone));
    expect(link.searchParams.get("dates")).toMatch(/^\d{8}\/\d{8}$/);
  });
});

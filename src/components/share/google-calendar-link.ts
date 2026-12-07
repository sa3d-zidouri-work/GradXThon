// A single-event Google Calendar link, and the whole-day date parts the .ics file shares.
// Plain TypeScript with no libraries, so it can render with the page.
// Feature 27 (add to calendar). Owner: stream 4 (moments, sharing and offline).
import { formatInZone } from "@/lib/time-zone";
import type { CalendarEvent } from "./calendar-events";

/** A whole-day date as [year, month, day] in the data's time zone. */
export function dayParts(moment: number, timeZone: string): [number, number, number] {
  const [year, month, day] = formatInZone(moment, timeZone, { dateStyle: "short" }, "en-CA")
    .split("-")
    .map(Number);
  return [year, month, day];
}

/** 2027-04-15T17:00:00.000Z -> 20270415T170000Z, as Google Calendar links want it. */
function googleTime(moment: number): string {
  return new Date(moment)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

export function googleCalendarLink(event: CalendarEvent, timeZone: string): string {
  const dates = event.allDay
    ? [event.startsAt, event.endsAt].map((moment) => dayParts(moment, timeZone).map(pad).join(""))
    : [event.startsAt, event.endsAt].map(googleTime);
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: dates.join("/"),
    details: event.description,
    location: event.location,
    ctz: timeZone,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

function pad(part: number): string {
  return String(part).padStart(2, "0");
}

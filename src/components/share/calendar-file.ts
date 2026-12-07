// Turns calendar events into an .ics file (opens Apple Calendar, Outlook or Google Calendar
// with every date at once) and into a single-event Google Calendar link. The calendar's name
// follows the chosen language.
// Feature 27 (add to calendar). Owner: stream 4 (moments, sharing and offline).
import { createEvents, type DateArray, type EventAttributes } from "ics";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { formatInZone } from "@/lib/time-zone";
import type { CalendarEvent } from "./calendar-events";

/** A whole-day date as [year, month, day] in the data's time zone. */
function dayParts(moment: number, timeZone: string): DateArray {
  const [year, month, day] = formatInZone(moment, timeZone, { dateStyle: "short" }, "en-CA")
    .split("-")
    .map(Number);
  return [year, month, day];
}

function toIcsEvent(event: CalendarEvent, timeZone: string, appUrl: string): EventAttributes {
  const shared = {
    uid: `${event.id}@gradxthon-journey`,
    title: event.title,
    description: `${event.description}\n${appUrl}`,
    location: event.location,
    url: appUrl,
  };
  if (event.allDay) {
    return {
      ...shared,
      start: dayParts(event.startsAt, timeZone),
      end: dayParts(event.endsAt, timeZone),
    };
  }
  return {
    ...shared,
    start: event.startsAt,
    startInputType: "utc",
    startOutputType: "utc",
    end: event.endsAt,
    endInputType: "utc",
    endOutputType: "utc",
    alarms: [{ action: "display", description: event.title, trigger: { days: 1, before: true } }],
  };
}

export function calendarFile(
  events: CalendarEvent[],
  timeZone: string,
  appUrl: string,
  language: Language = defaultLanguage,
): string {
  const { error, value } = createEvents(
    events.map((event) => toIcsEvent(event, timeZone, appUrl)),
    { calName: translate(language, "share.calendarName") },
  );
  if (error || !value) throw error ?? new Error("Could not build the calendar file");
  return value;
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

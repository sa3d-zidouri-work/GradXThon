// Turns calendar events into an .ics file (opens Apple Calendar, Outlook or Google Calendar
// with every date at once). Loaded only when the graduate taps "add to calendar", so the ics
// library stays out of the first page load. The calendar's name follows the chosen language.
// Feature 27 (add to calendar).
// Owner: stream 4 (moments, sharing and offline).
import { createEvents, type EventAttributes } from "ics";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import type { CalendarEvent } from "./calendar-events";
import { dayParts } from "./google-calendar-link";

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

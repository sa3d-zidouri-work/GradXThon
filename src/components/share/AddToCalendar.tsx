// "Add my dates to the calendar": one file with every date (Apple Calendar, Outlook and
// Google all open it), and a Google Calendar link for each date on its own, in the chosen
// language.
// Feature 27 (add to calendar). Owner: stream 4 (moments, sharing and offline).
"use client";

import { secondaryButton } from "@/components/cards/button-styles";
import { CalendarIcon, ChevronDownIcon } from "@/components/shell/icons";
import type { Graduate } from "@/contracts/domain";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { journeyCalendarEvents } from "./calendar-events";
import { downloadFile } from "./download-file";
import { googleCalendarLink } from "./google-calendar-link";

export function AddToCalendar({ graduate }: { graduate: Graduate | null }) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const { timeZone, batch } = data.meta;
  const events = journeyCalendarEvents(data, graduate, language);

  const saveAllDates = async () => {
    // The ics library loads on this tap, not with the page.
    const { calendarFile } = await import("./calendar-file");
    const text = calendarFile(events, timeZone, window.location.origin, language);
    downloadFile(new File([text], `class-${batch}-dates.ics`, { type: "text/calendar" }));
  };

  return (
    <div className="flex flex-col gap-2">
      <button type="button" className={secondaryButton} onClick={saveAllDates}>
        <CalendarIcon className="size-5" />
        {t("share.addAllDates", { count: events.length })}
      </button>
      <details className="group text-sm">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-ink-quiet hover:text-ink [&::-webkit-details-marker]:hidden">
          <ChevronDownIcon className="size-4 transition-transform group-open:rotate-180" />
          {t("share.addOneToGoogle")}
        </summary>
        <ul className="flex flex-col gap-1 ps-6">
          {events.map((event) => (
            <li key={event.id}>
              <a
                className="inline-block py-1.5 underline"
                href={googleCalendarLink(event, timeZone)}
                target="_blank"
                rel="noreferrer"
              >
                {event.title}
              </a>
              <span className="text-ink-quiet">
                {" · "}
                {formatInZone(
                  event.startsAt,
                  timeZone,
                  { dateStyle: "medium", ...(event.allDay ? {} : { timeStyle: "short" }) },
                  localeOf(language),
                )}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

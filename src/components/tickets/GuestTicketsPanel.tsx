// Invitations station panel: the graduate invites their guests (two free for every graduate,
// more bought from the university; organizers via Reval, Dec 7) by typing each guest's name;
// each name becomes a ticket with its own link and gate code, sent by WhatsApp or the share
// sheet and saved on the phone. In Arabic and English. Feature: guest tickets.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import type { StationPanelProps } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import {
  cleanGuestName,
  createGuestTicket,
  freeTicketCount,
  ticketHolderKey,
} from "./guest-ticket";
import { useGuestTickets } from "./guest-tickets-store";
import { IssuedTicket } from "./IssuedTicket";

const inputClass =
  "h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3 text-base text-ink placeholder:text-ink-quiet/60 focus:border-brand focus:outline-none";

function NewTicketForm({ slot, onIssue }: { slot: number; onIssue: (name: string) => void }) {
  const t = useT();
  const [name, setName] = useState("");
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (cleanGuestName(name)) onIssue(cleanGuestName(name));
      }}
    >
      <label className="sr-only" htmlFor={`guest-${slot}`}>
        {t("tickets.guestLabel", { slot })}
      </label>
      <input
        id={`guest-${slot}`}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder={t("tickets.guestPlaceholder")}
        className={inputClass}
      />
      <button
        type="submit"
        disabled={!cleanGuestName(name)}
        className="shrink-0 rounded-xl bg-brand px-4 font-bold text-on-brand disabled:opacity-40"
      >
        {t("tickets.issue")}
      </button>
    </form>
  );
}

export function GuestTicketsPanel({ profile, graduate }: StationPanelProps) {
  const data = useJourneyData();
  const t = useT();
  const holder = ticketHolderKey(profile);
  const names = useGuestTickets((state) => state.guestsByHolder[holder]) ?? [];
  const { issue, cancel } = useGuestTickets();
  const total = freeTicketCount(data, graduate);
  const slots = Array.from({ length: total }, (_, index) => index + 1);
  const issuedCount = slots.filter((slot) => names[slot - 1]).length;
  const graduateName = graduate?.name ?? profile.name ?? "";

  return (
    <section
      aria-labelledby="guest-tickets"
      className="flex flex-col gap-3 rounded-lg border border-brand/40 p-3"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 id="guest-tickets" className="font-bold">
          {t("tickets.panelTitle")}
        </h3>
        <span className="text-sm text-brand">
          {t("tickets.issued", { issued: issuedCount, total })}
        </span>
      </div>
      <p className="text-sm">
        {t("tickets.panelIntro", {
          count: total === 2 ? t("tickets.twoTickets") : t("tickets.ticketCount", { count: total }),
        })}
      </p>
      <ol className="flex flex-col gap-2">
        {slots.map((slot) => {
          const guestName = names[slot - 1];
          return (
            <li key={slot} className="flex flex-col gap-1">
              <span className="text-sm text-ink-quiet">{t("tickets.ticketNumber", { slot })}</span>
              {guestName ? (
                <IssuedTicket
                  ticket={createGuestTicket(data.meta.batch, profile, slot, guestName)}
                  graduateName={graduateName}
                  onCancel={() => cancel(holder, slot)}
                />
              ) : (
                <NewTicketForm slot={slot} onIssue={(name) => issue(holder, slot, name)} />
              )}
            </li>
          );
        })}
      </ol>
      <p className="text-sm">{t("tickets.freeAndExtra")}</p>
      <p className="text-sm">{t("tickets.rehearsalBonus")}</p>
      <p className="text-sm text-ink-quiet">{t("tickets.demoNote")}</p>
    </section>
  );
}

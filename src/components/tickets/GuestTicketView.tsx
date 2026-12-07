// The ticket page a guest opens from the graduate's link (/ticket?...): their name, who invited
// them, when and where, the gate code to show, and what to know on the night (arrival, gates,
// parking and bus, rules), all from the data; its parts arrive one after another, like the lines
// of a presentation slide. Mounted by src/app/ticket/page.tsx.
// Feature: guest tickets. Owner: stream 4 (moments, sharing and offline).
"use client";

import Link from "next/link";
import { useQrImage } from "@/components/share/use-qr-image";
import { journeyLinkQuery } from "@/components/share/share-link";
import { usePageQuery } from "@/components/share/use-page-query";
import { getJourneyData } from "@/data";
import { formatInZone } from "@/lib/time-zone";
import { guestNight, readTicketLink, ticketLinkQuery, type GuestTicket } from "./guest-ticket";
import { ticketTexts as texts } from "./ticket-texts";

function TicketCode({ ticket }: { ticket: GuestTicket }) {
  const qr = useQrImage(`/ticket?${ticketLinkQuery(ticket)}`, "#0b1220", "#ffffff");
  return (
    <div className="flex flex-col items-center gap-2">
      {/* A data URL made in the browser, so next/image has nothing to optimize. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {qr && <img src={qr} alt={texts.showAtGate} className="size-44 rounded-lg bg-white p-2" />}
      <span className="font-mono text-lg tracking-widest text-brand" dir="ltr">
        {ticket.code}
      </span>
      <span className="text-sm text-ink-quiet">{texts.showAtGate}</span>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-ink-quiet">{label}</dt>
      <dd className="font-bold">{children}</dd>
    </div>
  );
}

export function GuestTicketView() {
  const query = usePageQuery();
  if (query === null) return null; // wait for the browser
  const data = getJourneyData();
  const ticket = readTicketLink(new URLSearchParams(query), data);
  if (!ticket) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-3 p-6">
        <h1 className="text-xl font-bold">{texts.brokenTitle}</h1>
        <p className="text-ink-quiet">{texts.brokenText}</p>
        <Link className="underline" href="/">
          {texts.openJourney}
        </Link>
      </main>
    );
  }
  const night = guestNight(data);
  const college = data.colleges.find((candidate) => candidate.code === ticket.profile.collegeCode);
  const when = formatInZone(data.meta.ceremonyStartsAt, data.meta.timeZone, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <main className="mx-auto flex max-w-md stagger-rise flex-col gap-5 p-5">
      <section className="flex flex-col gap-4 rounded-3xl border border-brand/40 bg-card p-5">
        <h1 className="text-center text-xl font-bold text-brand">{texts.pageTitle}</h1>
        <dl className="grid grid-cols-2 gap-3">
          <Fact label={texts.guest}>{ticket.guestName}</Fact>
          <Fact label={texts.invitedBy}>
            {ticket.profile.name ?? college?.name ?? ""}
            {ticket.profile.name && college && (
              <span className="block text-sm font-normal">{college.name}</span>
            )}
          </Fact>
          <Fact label={texts.when}>{when}</Fact>
          <Fact label={texts.venue}>{data.meta.venue}</Fact>
        </dl>
        <TicketCode ticket={ticket} />
      </section>
      <dl className="flex flex-col gap-3">
        {night.arrival && <Fact label={texts.arrival}>{night.arrival}</Fact>}
        {night.gates.length > 0 && (
          <Fact label={texts.gates}>
            <ul className="font-normal">
              {night.gates.map(([who, gate]) => (
                <li key={who}>
                  {who}: <b>{gate}</b>
                </li>
              ))}
            </ul>
          </Fact>
        )}
        {night.familyLots.length > 0 && (
          <Fact label={texts.parking}>
            <span className="font-normal">
              {texts.parkingText(
                night.familyLots.slice(0, 3).join(" ثم "),
                night.busLine,
                night.busDropOff,
              )}
            </span>
          </Fact>
        )}
        {night.rules.length > 0 && (
          <Fact label={texts.rules}>
            <ul className="list-disc ps-5 font-normal">
              {night.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Fact>
        )}
      </dl>
      <Link className="text-brand underline" href={`/family?${journeyLinkQuery(ticket)}`}>
        {texts.familyGuide}
      </Link>
      <p className="text-sm text-ink-quiet">{texts.demoNote}</p>
    </main>
  );
}

// Guest tickets: the organizers let each graduate invite two people to the ceremony for free,
// and more tickets are bought from the university (Dec 7 clarification). This builds a ticket from the graduate and a guest's name, puts
// it in a link the guest opens on their phone, reads that link back, and gathers what a guest
// needs on the night from the data (gate, arrival, parking, bus, rules).
// Plain TypeScript, tested. Feature: guest tickets (invitations station). Owner: stream 4.
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { journeyLinkQuery, readJourneyLink } from "@/components/share/share-link";
import type { Language } from "@/i18n/language";

export interface GuestTicket {
  /** 1 for the first ticket, 2 for the second. */
  slot: number;
  guestName: string;
  code: string;
  profile: Profile;
}

const MAX_GUEST_NAME_LENGTH = 40;

/** A graduate's tickets: their own count from the organizers' record (guest_tickets) when known,
 *  else the class's base allowance (the smallest count any graduate has, two free). */
export function freeTicketCount(data: JourneyData, graduate: Graduate | null): number {
  if (graduate) return graduate.guestTickets;
  return Math.min(...data.graduates.map((candidate) => candidate.guestTickets));
}

/** Who holds the tickets: the graduate's id, or their college and gender for a typed profile. */
export function ticketHolderKey(profile: Profile): string {
  return profile.graduateId ?? `${profile.collegeCode}-${profile.gender}-${profile.degree}`;
}

/** A short check code (FNV-1a), so a ticket link with a changed name does not read back. */
function checkCode(text: string): string {
  let hash = 0x811c9dc5;
  for (const character of text) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36).toUpperCase().padStart(7, "0").slice(-5);
}

export function cleanGuestName(name: string): string {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_GUEST_NAME_LENGTH);
}

export function createGuestTicket(
  batch: number,
  profile: Profile,
  slot: number,
  guestName: string,
): GuestTicket {
  const name = cleanGuestName(guestName);
  const holder = ticketHolderKey(profile);
  return {
    slot,
    guestName: name,
    code: `C${batch}-${slot}-${checkCode(`${holder}|${slot}|${name}`)}`,
    profile,
  };
}

/** The ticket page's query: the graduate's journey link (with the language it was sent in)
 *  plus the guest, slot and code. */
export function ticketLinkQuery(ticket: GuestTicket, language?: Language): string {
  const query = new URLSearchParams(journeyLinkQuery({ profile: ticket.profile, language }));
  query.set("guest", ticket.guestName);
  query.set("slot", String(ticket.slot));
  query.set("ticket", ticket.code);
  return query.toString();
}

/** Reads a ticket link back; null when it is broken or its code does not match. */
export function readTicketLink(query: URLSearchParams, data: JourneyData): GuestTicket | null {
  const journey = readJourneyLink(query, data);
  const slot = Number(query.get("slot"));
  const guestName = cleanGuestName(query.get("guest") ?? "");
  if (!journey || !Number.isInteger(slot) || slot < 1 || !guestName) return null;
  const ticket = createGuestTicket(data.meta.batch, journey.profile, slot, guestName);
  return ticket.code === query.get("ticket") ? ticket : null;
}

export interface GuestNight {
  arrival: string | null;
  gates: [string, string][];
  familyLots: string[];
  busLine: string | null;
  busDropOff: string | null;
  rules: string[];
}

/** What every guest needs on ceremony night, from the stations, parking and bus data. */
export function guestNight(data: JourneyData): GuestNight {
  const guests = data.stations.flatMap((station) => Object.entries(station.guests ?? {}));
  const arrival = guests.find(([key]) => key === "arrival")?.[1];
  const gates = guests.find(([key]) => key === "stadium_gates")?.[1];
  const family = data.parking.categories.find((category) => category.id === "family");
  const familyLots = family?.fillOrder ?? [];
  const firstLotLine = data.busLines.lines.find((line) =>
    line.stops.some((stop) => stop.lotIds.includes(familyLots[0] ?? "")),
  );
  return {
    arrival: typeof arrival === "string" ? arrival : null,
    gates: gates && typeof gates === "object" ? Object.entries(gates) : [],
    familyLots,
    busLine: firstLotLine?.name ?? null,
    busDropOff: firstLotLine?.stops.at(-1)?.name ?? null,
    rules: data.stations.find((station) => station.id === "invitations")?.rules ?? [],
  };
}

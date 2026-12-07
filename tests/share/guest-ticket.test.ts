// Free guest tickets: two (or the graduate's own count) per graduate, a link that reads back
// only with its own code, and the night's guest facts taken from the data.
// Feature: guest tickets (invitations station). Owner: stream 4.
import { describe, expect, it } from "vitest";
import {
  createGuestTicket,
  freeTicketCount,
  guestNight,
  readTicketLink,
  ticketLinkQuery,
} from "@/components/tickets/guest-ticket";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData();
const graduate = data.graduates[0];
const profile = profileFromGraduate(graduate);

describe("guest tickets", () => {
  it("gives a typed profile the class's base allowance of two free tickets", () => {
    expect(freeTicketCount(data, null)).toBe(2);
    expect(freeTicketCount(data, graduate)).toBe(graduate.guestTickets);
  });

  it("reads a ticket link back with the same guest, slot and code", () => {
    const ticket = createGuestTicket(data.meta.batch, profile, 1, "  أمي  الغالية ");
    expect(ticket.guestName).toBe("أمي الغالية");
    expect(ticket.code).toMatch(/^C57-1-[0-9A-Z]{5}$/);
    const back = readTicketLink(new URLSearchParams(ticketLinkQuery(ticket)), data);
    expect(back).toMatchObject({ slot: 1, guestName: "أمي الغالية", code: ticket.code });
    expect(back?.profile.graduateId).toBe(graduate.id);
  });

  it("refuses a link whose guest name was changed", () => {
    const ticket = createGuestTicket(data.meta.batch, profile, 2, "أبي");
    const query = new URLSearchParams(ticketLinkQuery(ticket));
    query.set("guest", "شخص آخر");
    expect(readTicketLink(query, data)).toBeNull();
  });

  it("gives every guest the gates, family lots, bus and rules from the data", () => {
    const night = guestNight(data);
    expect(night.gates.length).toBeGreaterThan(0);
    expect(night.familyLots[0]).toBe("59");
    expect(night.busDropOff).toBe("نقطة الملعب 1");
    expect(night.rules.length).toBeGreaterThan(0);
  });
});

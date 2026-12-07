// The guest ticket page behind each free ticket a graduate sends (organizers' Dec 7
// clarification: every graduate may invite two people for free). Owner: integration; the view
// itself belongs to stream 4.
import type { Metadata } from "next";
import { SettingsBar } from "@/components/settings/SettingsBar";
import { GuestTicketView } from "@/components/tickets/GuestTicketView";

export const metadata: Metadata = { title: "رحلة الخريج | تذكرة الحفل" };

export default function TicketPage() {
  return (
    <>
      <SettingsBar />
      <GuestTicketView />
    </>
  );
}

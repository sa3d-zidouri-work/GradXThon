// The guest ticket page behind each free ticket a graduate sends (organizers' Dec 7
// clarification: every graduate may invite two people for free). The static title is the
// Arabic one (the default language the server renders); PageTitle switches the tab's title
// to English when that is the chosen language. Owner: integration; the view itself belongs
// to stream 4.
import type { Metadata } from "next";
import { SettingsBar } from "@/components/settings/SettingsBar";
import { PageTitle } from "@/components/share/PageTitle";
import { GuestTicketView } from "@/components/tickets/GuestTicketView";
import { defaultLanguage } from "@/i18n/language";
import { translate } from "@/i18n/translate";

export const metadata: Metadata = { title: translate(defaultLanguage, "app.ticketPageTitle") };

export default function TicketPage() {
  return (
    <>
      <PageTitle titleKey="app.ticketPageTitle" />
      <SettingsBar />
      <GuestTicketView />
    </>
  );
}

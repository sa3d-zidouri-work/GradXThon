// The family page behind the graduate's share link (feature 25). The static title is the
// Arabic one (the default language the server renders); PageTitle switches the tab's title
// to English when that is the chosen language. Owner: integration; the view itself belongs
// to stream 4.
import type { Metadata } from "next";
import { SettingsBar } from "@/components/settings/SettingsBar";
import { FamilyView } from "@/components/share/FamilyView";
import { PageTitle } from "@/components/share/PageTitle";
import { defaultLanguage } from "@/i18n/language";
import { translate } from "@/i18n/translate";

export const metadata: Metadata = { title: translate(defaultLanguage, "app.familyPageTitle") };

export default function FamilyPage() {
  return (
    <>
      <PageTitle titleKey="app.familyPageTitle" />
      <SettingsBar />
      <FamilyView />
    </>
  );
}

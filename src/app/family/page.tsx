// The family page behind the graduate's share link (feature 25). The static title is the
// Arabic one (the default language the server renders); PageTitle switches the tab's title
// to English when that is the chosen language. Owner: integration; the view itself belongs
// to stream 4.
import type { Metadata } from "next";
import { FamilyView } from "@/components/share/FamilyView";
import { defaultLanguage } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { PageTitle } from "../PageTitle";

export const metadata: Metadata = { title: translate(defaultLanguage, "app.familyPageTitle") };

export default function FamilyPage() {
  return (
    <>
      <PageTitle titleKey="app.familyPageTitle" />
      <FamilyView />
    </>
  );
}

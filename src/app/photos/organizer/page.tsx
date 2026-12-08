// The organizer's sorting page: the night's photos plus one photo per graduate become one
// album per graduate; the tab title follows the chosen language. Feature: find all your photos
// (organizer side).
// Owner: stream 11 (find my photos).
import type { Metadata } from "next";
import { defaultLanguage } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { PageTitle } from "../../PageTitle";
import { OrganizerView } from "@/components/photos/OrganizerView";

export const metadata: Metadata = {
  title: translate(defaultLanguage, "app.photosOrganizerPageTitle"),
};

export default function PhotosOrganizerPage() {
  return (
    <>
      <PageTitle titleKey="app.photosOrganizerPageTitle" />
      <OrganizerView />
    </>
  );
}

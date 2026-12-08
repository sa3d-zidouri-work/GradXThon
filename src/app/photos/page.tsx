// The "صوري" page: after the ceremony, one selfie finds every photo of the night you are in.
// Feature: find all your photos; the tab title follows the chosen language.
// Owner: stream 11 (find my photos).
import type { Metadata } from "next";
import { defaultLanguage } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { PageTitle } from "../PageTitle";
import { MyPhotos } from "@/components/photos/MyPhotos";

export const metadata: Metadata = { title: translate(defaultLanguage, "app.photosPageTitle") };

export default function PhotosPage() {
  return (
    <>
      <PageTitle titleKey="app.photosPageTitle" />
      <MyPhotos />
    </>
  );
}

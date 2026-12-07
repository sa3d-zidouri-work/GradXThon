// The family page behind the graduate's share link (feature 25). Owner: integration; the
// view itself belongs to stream 4.
import type { Metadata } from "next";
import { SettingsBar } from "@/components/settings/SettingsBar";
import { FamilyView } from "@/components/share/FamilyView";

export const metadata: Metadata = { title: "رحلة الخريج | دليل العائلة" };

export default function FamilyPage() {
  return (
    <>
      <SettingsBar />
      <FamilyView />
    </>
  );
}

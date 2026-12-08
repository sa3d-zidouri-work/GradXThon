// The organizer's sorting page: the night's photos plus one photo per graduate become one
// album per graduate. Feature: find all your photos (organizer side).
// Owner: stream 11 (find my photos).
import type { Metadata } from "next";
import { OrganizerView } from "@/components/photos/OrganizerView";

export const metadata: Metadata = { title: "رحلة الخريج | فرز صور الحفل" };

export default function PhotosOrganizerPage() {
  return <OrganizerView />;
}

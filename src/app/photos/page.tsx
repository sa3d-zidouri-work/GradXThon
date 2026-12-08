// The "صوري" page: after the ceremony, one selfie finds every photo of the night you are in.
// Feature: find all your photos. Owner: stream 11 (find my photos).
import type { Metadata } from "next";
import { MyPhotos } from "@/components/photos/MyPhotos";

export const metadata: Metadata = { title: "رحلة الخريج | صوري من الحفل" };

export default function PhotosPage() {
  return <MyPhotos />;
}

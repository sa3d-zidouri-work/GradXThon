// The family page behind the share link (/family?g=...): reads the graduate from the link and
// shows the family guide, or a friendly note when the link is broken. Mounted by
// src/app/family/page.tsx. Feature 25 (family share link).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import Link from "next/link";
import { getJourneyData } from "@/data";
import { useNow } from "@/state/use-now";
import { FamilyGuide } from "./FamilyGuide";
import { readJourneyLink } from "./share-link";
import { usePageQuery } from "./use-page-query";

export function FamilyView() {
  const query = usePageQuery();
  const now = useNow();
  if (query === null || now === null) return null; // wait for the browser
  const link = readJourneyLink(new URLSearchParams(query), getJourneyData());
  if (!link) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-3 p-6">
        <h1 className="text-xl font-bold">لم نتعرف على هذا الرابط</h1>
        <p className="text-text-quiet">اطلب من الخريج إرسال رابط دليل العائلة مرة أخرى.</p>
        <Link className="underline" href="/">
          افتح رحلة الخريج
        </Link>
      </main>
    );
  }
  return <FamilyGuide profile={link.profile} now={now} />;
}

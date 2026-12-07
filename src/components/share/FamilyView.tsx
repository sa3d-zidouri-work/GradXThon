// The family page behind the share link (/family?g=...): reads the graduate from the link and
// shows the family guide, or a friendly note when the link is broken. A first visit opens in
// the language the link was shared in. Mounted by src/app/family/page.tsx.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import Link from "next/link";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useNow } from "@/state/use-now";
import { FamilyGuide } from "./FamilyGuide";
import { readJourneyLink, readLinkLanguage } from "./share-link";
import { useLinkLanguage } from "./use-link-language";
import { usePageQuery } from "./use-page-query";

export function FamilyView() {
  const query = usePageQuery();
  const now = useNow();
  const data = useJourneyData();
  const t = useT();
  useLinkLanguage(query === null ? undefined : readLinkLanguage(new URLSearchParams(query)));
  if (query === null || now === null) return null; // wait for the browser
  const link = readJourneyLink(new URLSearchParams(query), data);
  if (!link) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-3 p-6">
        <h1 className="text-xl font-bold">{t("share.brokenLinkTitle")}</h1>
        <p className="text-ink-quiet">{t("share.brokenLinkText")}</p>
        <Link className="underline" href="/">
          {t("share.openJourney")}
        </Link>
      </main>
    );
  }
  return <FamilyGuide profile={link.profile} now={now} />;
}

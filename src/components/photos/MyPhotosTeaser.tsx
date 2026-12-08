// A small card for the "after the ceremony" station that leads to the "صوري" page. Fits the
// station panel slot (StationPanelProps) so integration can list it for station "after".
// Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import Link from "next/link";
import type { StationPanelProps } from "@/contracts/scene";
import { SparkIcon } from "@/components/shell/icons";
import { photosText } from "./photos-text";

export function MyPhotosTeaser(_props: Partial<StationPanelProps>) {
  return (
    <section
      aria-label={photosText.teaserTitle}
      className="flex items-center gap-3 rounded-lg border border-line p-3"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-ink">
        <SparkIcon className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{photosText.teaserTitle}</p>
        <p className="text-sm text-ink-quiet">{photosText.teaserLead}</p>
      </div>
      <Link
        href="/photos"
        className="shrink-0 rounded-full bg-brand px-4 py-2 font-bold text-on-brand"
      >
        {photosText.teaserAction}
      </Link>
    </section>
  );
}

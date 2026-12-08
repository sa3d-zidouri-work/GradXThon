// On a desktop or tablet: a QR code that opens this same journey on the graduate's phone, on
// the same day, station and language. Hidden on phones. Feature 47 (scan to continue on your phone).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useT } from "@/i18n/use-t";
import { brandColor } from "@/lib/theme-colors";
import { type JourneyLink, journeyLinkQuery } from "./share-link";
import { useQrImage } from "./use-qr-image";

export function ContinueOnPhone({ link }: { link: JourneyLink }) {
  const qrImage = useQrImage(`/?${journeyLinkQuery(link)}`, brandColor, "#ffffff");
  const t = useT();

  return (
    <div className="hidden items-center gap-4 rounded-2xl border border-line p-4 md:flex">
      {qrImage && (
        // A generated data URL; next/image would add nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qrImage} alt={t("share.continueQrAlt")} className="size-32 rounded" />
      )}
      <div>
        <p className="font-bold">{t("share.continueTitle")}</p>
        <p className="text-sm text-ink-quiet">{t("share.continueText")}</p>
      </div>
    </div>
  );
}

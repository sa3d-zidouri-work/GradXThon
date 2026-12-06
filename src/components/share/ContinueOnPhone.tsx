// On a desktop or tablet: a QR code that opens this same journey on the graduate's phone, on
// the same day and station. Hidden on phones. Feature 47 (scan to continue on your phone).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { nightColor } from "@/lib/theme-colors";
import { type JourneyLink, journeyLinkQuery } from "./share-link";

export function ContinueOnPhone({ link }: { link: JourneyLink }) {
  const query = journeyLinkQuery(link);
  const [qrImage, setQrImage] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    QRCode.toString(`${window.location.origin}/?${query}`, {
      type: "svg",
      margin: 1,
      color: { dark: nightColor, light: "#f3f1ea" },
    }).then((svg) => {
      if (isCurrent) setQrImage(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
    });
    return () => {
      isCurrent = false;
    };
  }, [query]);

  return (
    <div className="hidden items-center gap-4 rounded-lg border border-line p-3 md:flex">
      {qrImage && (
        // A generated data URL; next/image would add nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qrImage} alt="رمز QR لفتح رحلتك على الجوال" className="size-32 rounded" />
      )}
      <div>
        <p className="font-bold">أكمل رحلتك على جوالك</p>
        <p className="text-sm text-text-quiet">
          امسح الرمز بكاميرا الجوال، فتفتح رحلتك على المحطة نفسها دون أن نسألك من جديد.
        </p>
      </div>
    </div>
  );
}

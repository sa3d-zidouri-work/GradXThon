// Turns a link on this site into a QR code picture (an SVG data URL) in the given colors, drawn in the
// browser with the qrcode library. Used by "continue on your phone" (feature 47) and the
// graduation pass (feature 26). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useState } from "react";

/** path: the page and query, e.g. "/family?g=female&c=CCM"; the site's address goes in front. */
export function useQrImage(path: string, dark: string, light: string): string | null {
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    // The qrcode library loads when a code is first shown, not with the page.
    import("qrcode")
      .then((QRCode) =>
        QRCode.toString(`${window.location.origin}${path}`, {
          type: "svg",
          margin: 1,
          color: { dark, light },
        }),
      )
      .then((svg) => {
        if (isCurrent) setImage(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
      });
    return () => {
      isCurrent = false;
    };
  }, [path, dark, light]);

  return image;
}

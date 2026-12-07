// The pre-rendered view from a seat zone, for devices without 3D: a still picture taken from
// the same 3D scene by scripts/seat-views. Hidden when the picture is missing.
// Feature 29. Owner: stream 5 (3D stadium and world).
"use client";

import Image from "next/image";
import { useState } from "react";
import { useT } from "@/i18n/use-t";
import { zoneOf } from "@/three/stadium/seat-layout";
import { seatViewImageSize, seatViewImageUrl } from "@/three/stadium/seat-view-images";

interface SeatViewImageProps {
  blockId: string;
  caption: string;
}

export function SeatViewImage({ blockId, caption }: SeatViewImageProps) {
  const zone = zoneOf(blockId);
  const t = useT();
  const [missingZone, setMissingZone] = useState<string | null>(null);
  if (missingZone === zone) return null;

  return (
    <figure className="grid gap-1">
      <Image
        src={seatViewImageUrl(zone)}
        alt={t("stadium.seatViewAlt", { place: caption })}
        width={seatViewImageSize.width}
        height={seatViewImageSize.height}
        className="h-auto w-full rounded-lg"
        onError={() => setMissingZone(zone)}
        unoptimized
      />
      <figcaption className="text-xs text-ink-quiet">
        {t("stadium.seatViewCaption", { place: caption })}
      </figcaption>
    </figure>
  );
}

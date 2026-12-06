// The small 3D object on every station card (gown, invitation, bus, gate, certificate...).
// The 3D code loads on its own after the page is up, so the card text is never kept waiting.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import dynamic from "next/dynamic";

const CardObjectView = dynamic(
  () => import("./CardObjectView").then((module) => module.CardObjectView),
  { ssr: false },
);

export function CardObject({ stationId }: { stationId: string }) {
  return <CardObjectView stationId={stationId} />;
}

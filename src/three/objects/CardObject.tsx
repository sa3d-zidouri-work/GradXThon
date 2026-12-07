// The small 3D object on every station card (gown, invitation, bus, gate, march...).
// The 3D code loads on its own once the browser is idle after the page is up, so the card
// text, and slower phones' first taps, are never kept waiting for three.js.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const CardObjectView = dynamic(
  () => import("./CardObjectView").then((module) => module.CardObjectView),
  { ssr: false },
);

/** The longest the object waits for an idle moment before it loads anyway. */
const idleTimeoutMs = 2500;

function useBrowserIdle(): boolean {
  const [isIdle, setIsIdle] = useState(false);
  useEffect(() => {
    if (typeof window.requestIdleCallback !== "function") {
      const timer = window.setTimeout(() => setIsIdle(true), idleTimeoutMs);
      return () => window.clearTimeout(timer);
    }
    const request = window.requestIdleCallback(() => setIsIdle(true), { timeout: idleTimeoutMs });
    return () => window.cancelIdleCallback(request);
  }, []);
  return isIdle;
}

export function CardObject({ stationId }: { stationId: string }) {
  const isIdle = useBrowserIdle();
  return isIdle ? <CardObjectView stationId={stationId} /> : null;
}

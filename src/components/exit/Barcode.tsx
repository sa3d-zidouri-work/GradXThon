// A scannable square code drawn as SVG, like the barcode on the paper bus cards drivers hand
// out today. The qrcode library loads when the card first shows, not with the page; until
// then the same white square holds the place. Feature 20. Owner: stream 7 (campus, buses and exit).
"use client";

import { useEffect, useState } from "react";

/** Light squares the scanner needs around the code. */
const quietZone = 2;

interface DrawnCode {
  side: number;
  darkSquares: string;
}

async function drawCode(text: string): Promise<DrawnCode> {
  const { create } = await import("qrcode");
  const { modules } = create(text, { errorCorrectionLevel: "M" });
  let darkSquares = "";
  for (let row = 0; row < modules.size; row++) {
    for (let column = 0; column < modules.size; column++) {
      if (modules.get(row, column)) {
        darkSquares += `M${column + quietZone} ${row + quietZone}h1v1h-1z`;
      }
    }
  }
  return { side: modules.size + quietZone * 2, darkSquares };
}

export function Barcode({ text, label }: { text: string; label: string }) {
  const [code, setCode] = useState<DrawnCode | null>(null);

  useEffect(() => {
    let isCurrent = true;
    drawCode(text).then((drawn) => {
      if (isCurrent) setCode(drawn);
    });
    return () => {
      isCurrent = false;
    };
  }, [text]);

  const side = code?.side ?? 1;
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${side} ${side}`} className="h-28 w-28">
      <rect width={side} height={side} fill="#ffffff" />
      {code && <path d={code.darkSquares} fill="#0b1020" shapeRendering="crispEdges" />}
    </svg>
  );
}

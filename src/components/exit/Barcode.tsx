// A scannable square code drawn as SVG, like the barcode on the paper bus cards drivers hand
// out today. Feature 20. Owner: stream 7 (campus, buses and exit).
import { create } from "qrcode";

/** Light squares the scanner needs around the code. */
const quietZone = 2;

export function Barcode({ text, label }: { text: string; label: string }) {
  const { modules } = create(text, { errorCorrectionLevel: "M" });
  const side = modules.size + quietZone * 2;
  let darkSquares = "";
  for (let row = 0; row < modules.size; row++) {
    for (let column = 0; column < modules.size; column++) {
      if (modules.get(row, column)) {
        darkSquares += `M${column + quietZone} ${row + quietZone}h1v1h-1z`;
      }
    }
  }
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${side} ${side}`} className="h-28 w-28">
      <rect width={side} height={side} fill="#ffffff" />
      <path d={darkSquares} fill="#0b1020" shapeRendering="crispEdges" />
    </svg>
  );
}

// The digital bus card: the line's color and name, where to board, where it drops you, your
// lot, who the line serves and a code to show the driver, like the color-coded paper cards
// used today.
// Feature 20. Owner: stream 7 (campus, buses and exit).
import { readableTextColor } from "@/components/shell/readable-text-color";
import { Barcode } from "./Barcode";
import type { ParkingLot } from "./plan-types";
import type { YourBus } from "./your-bus";

interface BusCardProps {
  bus: YourBus;
  lot: ParkingLot | null;
  holderName: string;
  /** The text inside the code, unique to this graduate and line. */
  code: string;
  /** "اركب من" before the ceremony, other words for the ride back. */
  boardWords?: string;
}

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-quiet">{label}</dt>
      <dd className="font-bold">{value}</dd>
    </div>
  );
}

export function BusCard({ bus, lot, holderName, code, boardWords = "اركب من" }: BusCardProps) {
  const { line, pickup, dropOff } = bus;
  return (
    <article
      aria-label={`بطاقة الحافلة: ${line.name}`}
      className="overflow-hidden rounded-xl border-2 bg-page"
      style={{ borderColor: line.color }}
    >
      <header
        className="flex items-center justify-between px-4 py-2 font-bold"
        style={{ background: line.color, color: readableTextColor(line.color) }}
      >
        <span>بطاقة الحافلة</span>
        <span>{line.name}</span>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <dl className="grid gap-2">
          <CardRow label={boardWords} value={pickup.name} />
          <CardRow label="تنزل عند" value={dropOff.name} />
          {lot && <CardRow label="موقفك" value={lot.name} />}
          <CardRow label="يخدم هذا الخط" value={line.serves} />
          <CardRow label="صاحب البطاقة" value={holderName} />
        </dl>
        <Barcode text={code} label={`رمز بطاقة ${line.name}`} />
      </div>
      <p className="px-4 pb-3 text-sm text-ink-quiet">أظهر هذه البطاقة للسائق عند الركوب.</p>
    </article>
  );
}

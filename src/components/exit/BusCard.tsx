// The digital bus card: the line's color and name, where to board, where it drops you, your
// lot, who the line serves and a code to show the driver, like the color-coded paper cards
// used today, in Arabic and English.
// Feature 20. Owner: stream 7 (campus, buses and exit).
"use client";

import { readableTextColor } from "@/components/shell/readable-text-color";
import { useT } from "@/i18n/use-t";
import { Barcode } from "./Barcode";
import type { ParkingLot } from "./plan-types";
import type { YourBus } from "./your-bus";

interface BusCardProps {
  bus: YourBus;
  lot: ParkingLot | null;
  holderName: string;
  /** The text inside the code, unique to this graduate and line. */
  code: string;
  /** "Board at" before the ceremony, other words for the ride back. */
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

export function BusCard({ bus, lot, holderName, code, boardWords }: BusCardProps) {
  const t = useT();
  const { line, pickup, dropOff } = bus;
  return (
    <article
      aria-label={t("exit.busCardOf", { line: line.name })}
      className="overflow-hidden rounded-xl border-2 bg-page"
      style={{ borderColor: line.color }}
    >
      <header
        className="flex items-center justify-between px-4 py-2 font-bold"
        style={{ background: line.color, color: readableTextColor(line.color) }}
      >
        <span>{t("exit.busCard")}</span>
        <span>{line.name}</span>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <dl className="grid gap-2">
          <CardRow label={boardWords ?? t("exit.boardAt")} value={pickup.name} />
          <CardRow label={t("exit.getOffAt")} value={dropOff.name} />
          {lot && <CardRow label={t("exit.yourLot")} value={lot.name} />}
          <CardRow label={t("exit.lineServes")} value={line.serves} />
          <CardRow label={t("exit.cardHolder")} value={holderName} />
        </dl>
        <Barcode text={code} label={t("exit.cardCodeOf", { line: line.name })} />
      </div>
      <p className="px-4 pb-3 text-sm text-ink-quiet">{t("exit.showDriver")}</p>
    </article>
  );
}

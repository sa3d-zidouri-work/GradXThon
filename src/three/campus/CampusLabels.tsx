// The campus name tags as one page layer over the 3D canvas: a small Arabic pill per lot,
// stop and pin, gold for the graduate's own places. The label board moves them each frame
// and hides a tag that would cover a more important one.
// Features 16, 21, 24. Owner: stream 7 (campus, buses and exit).
"use client";

import type { CampusLabel } from "./campus-labels";
import type { LabelBoard } from "./label-board";

interface CampusLabelsProps {
  labels: CampusLabel[];
  board: LabelBoard;
  /** Walk mode is first person, so the map tags step aside. */
  isHidden: boolean;
}

export function CampusLabels({ labels, board, isHidden }: CampusLabelsProps) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${isHidden ? "hidden" : ""}`}
    >
      {labels.map((label) => (
        <span
          key={label.id}
          dir="rtl"
          ref={(element) =>
            element
              ? board.attach(
                  label.id,
                  element,
                  [label.at[0], label.height, label.at[1]],
                  label.rank,
                )
              : undefined
          }
          style={{ visibility: "hidden" }}
          className={`absolute left-0 top-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold shadow ${
            label.isYours ? "bg-brand text-on-brand" : "bg-page/80 text-ink"
          }`}
        >
          {label.text}
        </span>
      ))}
    </div>
  );
}

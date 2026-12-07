// The end of a station page: "أنهيت هذه المحطة" marks it done (the progress bar fills and a
// celebration plays), then names the next station. A station with a "bring" checklist stays
// locked until every item is ticked; the locked button leads back to the checklist.
// Requirement: a celebration on finishing each station; features 8 and 41.
// Owner: stream 3 (app shell and cards).
import { CheckIcon, LockIcon } from "@/components/shell/icons";

interface FinishStationProps {
  isCompleted: boolean;
  nextTitle: string | null;
  /** Items of the "bring" checklist not ticked yet. */
  itemsLeft: number;
  onComplete: () => void;
  onShowChecklist: () => void;
}

const button =
  "flex h-14 w-full shrink-0 items-center justify-center gap-2 rounded-2xl px-7 text-lg font-bold transition active:scale-[0.98] sm:w-auto";

export function FinishStation(props: FinishStationProps) {
  const { isCompleted, nextTitle, itemsLeft } = props;
  if (isCompleted) {
    return (
      <p
        role="status"
        className="flex items-center gap-3 rounded-3xl border border-green/30 bg-green-soft p-5 font-semibold text-green"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green text-white">
          <CheckIcon className="size-5" />
        </span>
        أنجزت هذه المحطة{nextTitle ? `. التالية: ${nextTitle}` : ". مبروك، أكملت الرحلة!"}
      </p>
    );
  }
  const isLocked = itemsLeft > 0;
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-card p-5 text-center shadow-sm sm:flex-row sm:p-6 sm:text-start">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-lg font-bold">
          {isLocked ? "بقيت قائمة «أحضر معك»" : "أكملت كل ما في هذه المحطة؟"}
        </p>
        <p className="text-sm text-ink-quiet">
          {isLocked
            ? `علّم كل ما في القائمة لتُنهي المحطة. الباقي: ${itemsLeft}`
            : nextTitle
              ? `علّمها منجزة لتنتقل إلى: ${nextTitle}`
              : "علّمها منجزة لتُكمل رحلتك."}
        </p>
      </div>
      {isLocked ? (
        <button
          type="button"
          onClick={props.onShowChecklist}
          className={`${button} border border-line-strong bg-subtle text-ink-quiet hover:text-ink`}
        >
          <LockIcon className="size-5" />
          أكمل القائمة أولًا
        </button>
      ) : (
        <button
          type="button"
          onClick={props.onComplete}
          className={`${button} bg-green text-white shadow-lg shadow-green/30 hover:brightness-110`}
        >
          <CheckIcon className="size-5" />
          أنهيت هذه المحطة
        </button>
      )}
    </div>
  );
}

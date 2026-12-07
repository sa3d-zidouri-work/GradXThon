// The end of a station page: "أنهيت هذه المحطة" marks it done (the progress bar fills and a
// celebration plays), then offers the next station. Requirement: a celebration on finishing
// each station; feature 8. Owner: stream 3 (app shell and cards).
import { CheckIcon } from "@/components/shell/icons";

interface FinishStationProps {
  isCompleted: boolean;
  nextTitle: string | null;
  onComplete: () => void;
}

export function FinishStation({ isCompleted, nextTitle, onComplete }: FinishStationProps) {
  if (isCompleted) {
    return (
      <p
        role="status"
        className="flex items-center justify-center gap-2 rounded-3xl bg-green-soft p-5 font-semibold text-green"
      >
        <CheckIcon className="size-5" />
        أنجزت هذه المحطة{nextTitle ? `. التالية: ${nextTitle}` : ". مبروك، أكملت الرحلة!"}
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={onComplete}
      className="flex h-14 items-center justify-center gap-2 rounded-3xl border-2 border-green bg-card text-lg font-bold text-green transition hover:bg-green hover:text-white active:scale-[0.98]"
    >
      <CheckIcon className="size-5" />
      أنهيت هذه المحطة
    </button>
  );
}

// A big play button for one of the journey's shows (the stadium opening, your night in a
// minute), sized for the night journey header: a gold play disc, the show's name and how long
// it runs. On phones the name and the detail may each wrap to a second line (English names
// run longer), never cut off.
// Shows play only when tapped, never on their own. Owner: stream 4 (moments).
import { PlayIcon } from "@/components/shell/icons";

interface ShowLaunchButtonProps {
  title: string;
  detail: string;
  onClick: () => void;
}

export function ShowLaunchButton({ title, detail, onClick }: ShowLaunchButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border border-line bg-card p-2.5 pe-3 text-start text-ink transition hover:border-line-strong active:scale-[0.98]"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-on-gold shadow-[0_0_18px] shadow-gold/50 transition group-hover:scale-105">
        <PlayIcon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2 text-sm leading-tight font-bold text-balance">{title}</span>
        <span className="line-clamp-2 text-xs leading-snug text-ink-quiet">{detail}</span>
      </span>
    </button>
  );
}

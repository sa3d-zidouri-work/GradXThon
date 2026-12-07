// A big play button for one of the journey's shows (the stadium opening, your night in a
// minute), sized for the teal home header: a gold play disc, the show's name and how long it
// runs; a longer English title wraps to a second line. Shows play only when tapped, never on
// their own. Owner: stream 4 (moments).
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
      className="group flex min-h-14 min-w-0 items-center gap-3 rounded-2xl bg-on-brand/10 p-2.5 pe-3 text-start text-on-brand transition hover:bg-on-brand/15 active:scale-[0.98]"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-brand-deep shadow-[0_0_18px] shadow-gold/50 transition group-hover:scale-105 dark:text-on-brand">
        <PlayIcon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2 text-sm font-bold">{title}</span>
        <span className="line-clamp-2 text-xs text-on-brand/75">{detail}</span>
      </span>
    </button>
  );
}

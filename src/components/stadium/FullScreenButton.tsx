// The button that opens the stadium view full screen and brings it back: a worded pill over
// wide views, a small square icon on phones so it does not cover the stadium. In Arabic and
// English. Feature 12.
// Owner: stream 5 (3D stadium and world).
"use client";

import { useT } from "@/i18n/use-t";

interface FullScreenButtonProps {
  expanded: boolean;
  onToggle: () => void;
  /** Icon only, for the phone layout; the words stay as the button's name. */
  compact?: boolean;
  className?: string;
}

export function FullScreenButton({
  expanded,
  onToggle,
  compact,
  className,
}: FullScreenButtonProps) {
  const t = useT();
  const name = expanded ? t("stadium.exitFullScreen") : t("stadium.fullScreen");
  const shape = compact
    ? "size-9 justify-center rounded-lg pointer-coarse:size-11"
    : "rounded-full px-3 py-1.5 text-sm pointer-coarse:min-h-11";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={expanded}
      aria-label={compact ? name : undefined}
      className={`pointer-events-auto items-center border border-line bg-page/80 font-bold text-ink backdrop-blur hover:border-brand focus-visible:outline-2 focus-visible:outline-brand ${shape} ${className ?? ""}`}
    >
      {compact ? <CornersIcon expanded={expanded} /> : name}
    </button>
  );
}

/** Four corners pointing out (open full screen) or in (back to the card). */
function CornersIcon({ expanded }: { expanded: boolean }) {
  const corners = expanded
    ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"
    : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5";
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d={corners} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

// The two button looks of a station card and the share section under it: one gold primary
// action with navy text, and outlined secondary actions, with the same height and corners.
// Feature 4 (one clear action). Owner: stream 3 (app shell and cards).

const buttonShape =
  "flex min-h-13 items-center justify-center gap-2 rounded-2xl px-6 py-2 text-center font-bold transition active:scale-[0.98] disabled:opacity-60";

/** Gold with navy text: the one action that matters most where it stands. */
export const primaryButton = `${buttonShape} bg-brand text-on-brand shadow-lg shadow-brand/20 hover:brightness-105`;

/** Outlined: every other action beside the primary one. */
export const secondaryButton = `${buttonShape} border border-line-strong text-ink hover:border-brand`;

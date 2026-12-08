// One look and one place for the two floating buttons, the helper's and the judge tour's.
// Below lg they are round icons in the prev/next bar's own row, tour at the start corner and
// helper at the end, in the side room the bar leaves for them (StationCarousel), so they never
// float over the card. From lg they stand side by side with their labels in one row at the
// bottom of the start corner, under the side column and clear of the card column; the side
// column fits itself above them (use-side-column-fit), so they never cover the running track.
// Both hide while a show, a dialog or the tour covers the page.
// Feature 28 (layout). Owner: stream 3 (app shell and cards).

const look =
  "fixed z-30 size-12 items-center justify-center gap-2 rounded-full border border-brand/60 bg-card text-brand shadow-lg shadow-black/40 transition-colors hover:bg-subtle lg:w-auto lg:px-4";

/**
 * The strip the buttons take at the bottom of the screen from lg: their 1rem gap to the edge,
 * their 3rem height, and 1rem of air above them. The side column keeps clear of it.
 */
export const floatingReservePx = 16 + 48 + 16;

/** Level with the prev/next bar's buttons (the bar's bottom padding). */
const inBarRow = "bottom-[max(0.5rem,env(safe-area-inset-bottom))]";

export const floatingLabelClass = "hidden text-sm font-bold lg:inline";

/** Classes for a floating button; `covered` hides it while something sits over the page. */
export function floatingButtonClass(place: "tour" | "helper", covered: boolean): string {
  const spot =
    place === "tour"
      ? `start-4 ${inBarRow} lg:bottom-4`
      : `end-4 ${inBarRow} lg:start-[11.5rem] lg:end-auto lg:bottom-4`;
  return `${look} ${spot} ${covered ? "hidden" : "flex"}`;
}

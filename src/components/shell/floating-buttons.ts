// One look and one place for the two floating buttons, the helper's and the judge tour's.
// Below lg they are round icons just above the prev/next bar, tour at the start corner and
// helper at the end, so neither shares the bar's row. From lg they stand together with their
// labels in the start corner under the side column, clear of the card column: tour below,
// helper above. Both hide while a show, a dialog or the tour covers the page.
// Feature 28 (layout). Owner: stream 3 (app shell and cards).

const look =
  "fixed z-30 size-12 items-center justify-center gap-2 rounded-full border border-brand/60 bg-card text-brand shadow-lg shadow-black/40 transition-colors hover:bg-subtle lg:w-auto lg:px-4";

const aboveBar = "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]";

export const floatingLabelClass = "hidden text-sm font-bold lg:inline";

/** Classes for a floating button; `covered` hides it while something sits over the page. */
export function floatingButtonClass(place: "tour" | "helper", covered: boolean): string {
  const spot =
    place === "tour"
      ? `start-4 ${aboveBar} lg:bottom-4`
      : `end-4 ${aboveBar} lg:start-4 lg:end-auto lg:bottom-20`;
  return `${look} ${spot} ${covered ? "hidden" : "flex"}`;
}

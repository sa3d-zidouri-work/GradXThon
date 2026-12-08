// The tour's stadium stop: the seating and march stations become four views of the same
// stadium in a row (the view from your seat, the stadium part by part, sitting in any chair,
// and walking with you in the march), each opened by pressing the button a visitor would
// press. Organizers' pitch order, step 4 (stadium, seating and march). Plain TypeScript,
// tested. Owner: stream 4 (moments, sharing and offline).
import type { MessageKey } from "@/i18n/messages";
import type { TourStep } from "./tour-steps";

interface StadiumView {
  stationId: string;
  title: MessageKey;
  note: MessageKey;
  /** The label of the button on the station page that opens this view. */
  press: MessageKey;
}

const stadiumViews: StadiumView[] = [
  {
    stationId: "seating",
    title: "demo.stadiumSeatViewTitle",
    note: "demo.stadiumSeatViewNote",
    press: "stadium.viewFromMySeat",
  },
  {
    stationId: "seating",
    title: "demo.stadiumApartTitle",
    note: "demo.stadiumApartNote",
    press: "moments.modelApart",
  },
  {
    stationId: "seating",
    title: "demo.stadiumSitTitle",
    note: "demo.stadiumSitNote",
    press: "moments.seatLookName",
  },
  {
    stationId: "procession",
    title: "demo.stadiumWalkTitle",
    note: "demo.stadiumWalkNote",
    press: "procession.walkWithMe",
  },
];

/** Time to glide down, press the button and watch the view. */
const VIEW_SECONDS = 14;

/**
 * Replaces the seating and march steps with the four stadium views, keeping each station's
 * moment. `translate` gives the texts in the tour's language.
 */
export function withStadiumStop(
  steps: TourStep[],
  translate: (key: MessageKey, values?: Record<string, string | number>) => string,
): TourStep[] {
  const stepFor = new Map(steps.map((step) => [step.stationId, step]));
  if (!stadiumViews.every((view) => stepFor.has(view.stationId))) return steps;
  const views = stadiumViews.map((view, index): TourStep => {
    const station = stepFor.get(view.stationId)!;
    return {
      ...station,
      title: translate("demo.stadiumStep", {
        view: index + 1,
        total: stadiumViews.length,
        title: translate(view.title),
      }),
      note: translate(view.note),
      seconds: VIEW_SECONDS,
      focus: "see",
      press: translate(view.press),
    };
  });
  const stopStations = new Set(stadiumViews.map((view) => view.stationId));
  const firstStopIndex = steps.findIndex((step) => stopStations.has(step.stationId));
  const others = steps.filter((step) => !stopStations.has(step.stationId));
  return [...others.slice(0, firstStopIndex), ...views, ...others.slice(firstStopIndex)];
}

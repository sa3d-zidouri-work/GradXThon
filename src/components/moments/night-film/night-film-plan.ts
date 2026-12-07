// Everything the night film needs, worked out once from the data: the script of shots, the
// camera and blueprint view of each, and the timeline that plays them. The launch button
// uses it too, to say how long the film runs. Part of "your night in a minute".
// Owner: stream 4 (moments, sharing and offline).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { nightViews } from "./night-cameras";
import { buildNightScript } from "./night-script";
import { buildTimeline } from "./night-timeline";

export function planNightFilm(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  calm = false,
) {
  const script = buildNightScript(data, profile, graduate);
  const views = nightViews(data, profile, graduate, script.shots);
  const clocks = script.shots.map((shot) => shot.clock);
  const first = clocks[0] ?? data.meta.ceremonyStartsAt;
  const last = clocks.at(-1) ?? first;
  const timeline = buildTimeline(views.cameras, [first, ...clocks, last], calm);
  return { script, views, timeline };
}

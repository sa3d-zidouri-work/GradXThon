// What the judge tour reads from the page: whether a full-screen show (the opening on a first
// visit, a film, the pass, the helper) is up, so the tour waits for it; whether a station's
// chapter is still playing above its card; and how to glide down to the station's 3D scene
// (its scene box, else the tallest canvas, so the card's small 3D object is skipped) or, with
// no scene, its first panel (not the station photo block under every card); and how to press
// a button on the station page for the stadium stop.
// Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).
import { stationViewId } from "@/components/shell/station-view";
import { snapshotSectionId } from "@/components/station-photos/StationSnapshot";
import { translate } from "@/i18n/translate";

/** The tour bar's DOM id, so the glide can keep the target clear of it. */
export const tourBarId = "judge-tour-bar";
/** The side-column spot the tour bar docks into on wide screens. */
export const tourDockId = "judge-tour-dock";

/** Room left above the target for the time machine banner at the top of the screen. */
const TOP_GAP_PX = 72;
/** Room kept below the target on wide screens for the card's previous and next bar. */
const NAV_ROOM_PX = 96;
/** A canvas shorter than this is the card's 3D object, not the station's scene. */
const MIN_SCENE_HEIGHT_PX = 200;

export function isShowOnScreen(): boolean {
  return document.querySelector("[aria-modal]") !== null;
}

/** A playing chapter is named "Station scene: …" in whichever language the page is in. */
const chapterSelector = (["ar", "en"] as const)
  .map((language) => translate(language, "chapters.sceneLabel", { caption: "" }).trim())
  .map((prefix) => `#${stationViewId} section[aria-label^="${prefix}"]`)
  .join(", ");

export function isChapterPlaying(): boolean {
  return document.querySelector(chapterSelector) !== null;
}

function findTarget(): Element | null {
  const card = document.querySelector(`#${stationViewId} article`);
  if (!card) return null;
  const heightOf = (element: Element) => element.getBoundingClientRect().height;
  // A station scene's box is there before its 3D loads (it loads only once near the screen).
  const sceneBox = card.querySelector("[data-station-scene]");
  const tallest = [...card.querySelectorAll("canvas")]
    .filter((canvas) => heightOf(canvas) >= MIN_SCENE_HEIGHT_PX)
    .sort((first, second) => heightOf(second) - heightOf(first))[0];
  return (
    sceneBox ?? tallest ?? card.querySelector(`section[aria-labelledby]:not(#${snapshotSectionId})`)
  );
}

/** Brings the target fully into view between the top banner and the tour bar; false when the
 * card has nothing to glide to yet. */
export function glideToScene(): boolean {
  const target = findTarget();
  if (!target) return false;
  const box = target.getBoundingClientRect();
  // On phones the tour bar docks at the bottom; on wide screens it sits in the side column.
  const bar = document.getElementById(tourBarId);
  const barAtBottom = bar !== null && getComputedStyle(bar).position === "fixed";
  const bottomEdge =
    (barAtBottom ? bar.getBoundingClientRect().top : window.innerHeight - NAV_ROOM_PX) - 12;
  // Show the whole target with what comes just before it, or its top when it is too tall.
  const fits = box.height <= bottomEdge - TOP_GAP_PX;
  const shift = fits ? box.bottom - bottomEdge : box.top - TOP_GAP_PX;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: window.scrollY + shift, behavior: calm ? "auto" : "smooth" });
  return true;
}

/** Presses the visible button on the station page whose text holds `label`; false if none. */
export function pressOnStation(label: string): boolean {
  const card = document.querySelector(`#${stationViewId} article`);
  const button = [...(card?.querySelectorAll("button") ?? [])].find(
    (candidate) => candidate.offsetParent !== null && candidate.textContent?.includes(label),
  );
  button?.click();
  return button !== undefined;
}

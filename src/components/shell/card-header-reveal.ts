// Keeps a newly chosen station's title in sight on one-column screens: when the card's header
// would sit under the prev/next bar, the page scrolls just far enough to lift it clear and
// leaves the track above in view. Measures layout positions, so the card's swap animation
// does not throw it off. Feature 5 (station cards). Owner: stream 3 (app shell and cards).
import { isOneColumn } from "./station-view";

export const stationCardsId = "station-cards";
export const stationBarId = "station-bar";

const breathingRoom = 24;
const topClearance = 72;

/** Where the header's bottom sits below the top of the cards area, ignoring transforms. */
function headerDepth(header: HTMLElement, cards: HTMLElement): number {
  let depth = header.offsetHeight;
  let node: HTMLElement | null = header;
  while (node && node !== cards) {
    depth += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return depth;
}

export function revealCardHeader(stationId: string, calm: boolean): void {
  if (!isOneColumn()) return;
  requestAnimationFrame(() => {
    const cards = document.getElementById(stationCardsId);
    const bar = document.getElementById(stationBarId);
    const header = cards?.querySelector<HTMLElement>(
      `article[aria-labelledby="station-${stationId}"] header`,
    );
    if (!cards || !bar || !header) return;
    const cardsTop = cards.getBoundingClientRect().top;
    const headerBottom = cardsTop + headerDepth(header, cards);
    const overlap = headerBottom + breathingRoom - bar.getBoundingClientRect().top;
    const room = cardsTop - topClearance;
    const shift = Math.min(overlap, room);
    if (overlap > 0 && shift > 0) {
      window.scrollBy({ top: shift, behavior: calm ? "instant" : "smooth" });
    }
  });
}

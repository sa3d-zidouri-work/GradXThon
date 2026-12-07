// Keeps the living night's name tags readable: after the campus label board has placed them,
// a tag that pokes past the screen's edge or under the HUD's own panels (marked
// data-hud-edge) fades out, except the graduate's own tag (data-yours), which is nudged back
// inside the clear area so it always reads whole. Plain DOM, no React and no 3D code.
// Part of "the whole night, alive" (feature 16). Owner: stream 4 (moments).

/** Pixels kept clear at the screen's sides and between a tag and a HUD panel. */
const edgeInset = 12;
const hudGap = 6;

interface Clear {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Each tag's last nudge and whether it showed, so unchanged tags are not written again. */
const lastPlaced = new WeakMap<HTMLElement, { x: number; y: number; isVisible: boolean }>();

function hudEdge(root: ParentNode, edge: "top" | "bottom", fallback: number): number {
  const panel = root.querySelector(`[data-hud-edge="${edge}"]`);
  if (!panel) return fallback;
  const box = panel.getBoundingClientRect();
  return edge === "top" ? box.bottom + hudGap : box.top - hudGap;
}

/** How far to move a span [start, end] so it sits within [min, max]. */
function shiftInto(start: number, end: number, min: number, max: number): number {
  if (start < min) return Math.round(min - start);
  if (end > max) return Math.round(Math.max(min - start, max - end));
  return 0;
}

export function keepTagsInView(layer: HTMLElement) {
  const screen = layer.getBoundingClientRect();
  const root = layer.parentElement ?? layer;
  const clear: Clear = {
    left: screen.left + edgeInset,
    right: screen.right - edgeInset,
    top: hudEdge(root, "top", screen.top + edgeInset),
    bottom: hudEdge(root, "bottom", screen.bottom - edgeInset),
  };
  const shown = [...layer.children].filter(
    (tag): tag is HTMLElement => tag instanceof HTMLElement && tag.style.visibility !== "hidden",
  );
  // Read every box first, then write, so the page lays out once per frame.
  const plans = shown.map((tag) => {
    const last = lastPlaced.get(tag);
    const box = tag.getBoundingClientRect();
    const left = box.left - (last?.x ?? 0);
    const top = box.top - (last?.y ?? 0);
    const shiftX = shiftInto(left, left + box.width, clear.left, clear.right);
    const shiftY = shiftInto(top, top + box.height, clear.top, clear.bottom);
    const fits = shiftX === 0 && shiftY === 0;
    const isYours = tag.dataset.yours !== undefined;
    const place = isYours
      ? { x: shiftX, y: shiftY, isVisible: true }
      : { x: 0, y: 0, isVisible: fits };
    return { tag, last, place };
  });
  for (const { tag, last, place } of plans) {
    if (last && last.x === place.x && last.y === place.y && last.isVisible === place.isVisible) {
      continue;
    }
    lastPlaced.set(tag, place);
    tag.style.translate = `${place.x}px ${place.y}px`;
    tag.style.opacity = place.isVisible ? "1" : "0";
  }
}

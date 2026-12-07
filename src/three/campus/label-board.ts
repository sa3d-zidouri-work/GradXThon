// Keeps the campus name tags (plain page elements laid over the canvas) pinned to their
// places in 3D: each frame it projects every place onto the screen and moves its tag there,
// hiding tags that fall behind the camera or off screen, and tags that would cover a tag of
// a lower rank (a more important one). One page layer instead of one React root per tag, so
// switching stations fast is safe and phones do less work.
// Feature 16. Owner: stream 7 (campus, buses and exit).
import { Vector3, type Camera } from "three";

interface Tag {
  element: HTMLElement;
  place: Vector3;
  rank: number;
  /** On-screen size in pixels, measured once the tag has been laid out. */
  width: number;
  height: number;
  lastStyle: string;
}

interface ScreenBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** How far past the screen edge (in screen widths) a tag may sit before it is hidden. */
const edgeAllowance = 0.1;
/** Pixels kept clear between two shown tags. */
const tagGap = 3;

function overlaps(a: ScreenBox, b: ScreenBox): boolean {
  return (
    a.left < b.right + tagGap &&
    b.left < a.right + tagGap &&
    a.top < b.bottom + tagGap &&
    b.top < a.bottom + tagGap
  );
}

export class LabelBoard {
  private readonly tags = new Map<string, Tag>();
  private tagsByRank: Tag[] | null = null;
  private readonly onScreen = new Vector3();

  /** Starts moving a tag with its place; returns the function that stops it. */
  attach(id: string, element: HTMLElement, place: [number, number, number], rank = 0) {
    this.tags.set(id, {
      element,
      place: new Vector3(...place),
      rank,
      width: 0,
      height: 0,
      lastStyle: "",
    });
    this.tagsByRank = null;
    return () => {
      if (this.tags.get(id)?.element !== element) return;
      this.tags.delete(id);
      this.tagsByRank = null;
    };
  }

  /** Moves every tag to where its place shows on a screen of this size. */
  place(camera: Camera, width: number, height: number) {
    const reach = 1 + edgeAllowance * 2;
    const taken: ScreenBox[] = [];
    for (const tag of this.inRankOrder()) {
      this.onScreen.copy(tag.place).project(camera);
      const x = Math.round(((this.onScreen.x + 1) / 2) * width);
      const y = Math.round(((1 - this.onScreen.y) / 2) * height);
      const isInView =
        this.onScreen.z < 1 &&
        Math.abs(this.onScreen.x) < reach &&
        Math.abs(this.onScreen.y) < reach;
      const box = isInView ? this.boxAt(tag, x, y) : null;
      const isShown = box !== null && !taken.some((other) => overlaps(box, other));
      if (isShown) taken.push(box);
      const style = isShown ? `${x},${y}` : "hidden";
      if (style === tag.lastStyle) continue;
      tag.lastStyle = style;
      tag.element.style.visibility = isShown ? "visible" : "hidden";
      if (isShown) tag.element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  }

  private inRankOrder(): Tag[] {
    this.tagsByRank ??= [...this.tags.values()].sort((a, b) => a.rank - b.rank);
    return this.tagsByRank;
  }

  /** The tag's box when centered on (x, y); measured the first time it is laid out. */
  private boxAt(tag: Tag, x: number, y: number): ScreenBox {
    if (tag.width === 0) {
      tag.width = tag.element.offsetWidth ?? 0;
      tag.height = tag.element.offsetHeight ?? 0;
    }
    const halfWidth = tag.width / 2;
    const halfHeight = tag.height / 2;
    return {
      left: x - halfWidth,
      top: y - halfHeight,
      right: x + halfWidth,
      bottom: y + halfHeight,
    };
  }
}

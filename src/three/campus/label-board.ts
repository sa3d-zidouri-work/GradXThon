// Keeps the campus name tags (plain page elements laid over the canvas) pinned to their
// places in 3D: each frame it projects every place onto the screen and moves its tag there,
// hiding tags that fall behind the camera or off screen. One page layer instead of one React
// root per tag, so switching stations fast is safe and phones do less work.
// Feature 16. Owner: stream 7 (campus, buses and exit).
import { Vector3, type Camera } from "three";

interface Tag {
  element: HTMLElement;
  place: Vector3;
  lastStyle: string;
}

/** How far past the screen edge (in screen widths) a tag may sit before it is hidden. */
const edgeAllowance = 0.1;

export class LabelBoard {
  private readonly tags = new Map<string, Tag>();
  private readonly onScreen = new Vector3();

  /** Starts moving a tag with its place; returns the function that stops it. */
  attach(id: string, element: HTMLElement, place: [number, number, number]) {
    this.tags.set(id, { element, place: new Vector3(...place), lastStyle: "" });
    return () => {
      if (this.tags.get(id)?.element === element) this.tags.delete(id);
    };
  }

  /** Moves every tag to where its place shows on a screen of this size. */
  place(camera: Camera, width: number, height: number) {
    const reach = 1 + edgeAllowance * 2;
    for (const tag of this.tags.values()) {
      this.onScreen.copy(tag.place).project(camera);
      const isShown =
        this.onScreen.z < 1 &&
        Math.abs(this.onScreen.x) < reach &&
        Math.abs(this.onScreen.y) < reach;
      const x = Math.round(((this.onScreen.x + 1) / 2) * width);
      const y = Math.round(((1 - this.onScreen.y) / 2) * height);
      const style = isShown ? `${x},${y}` : "hidden";
      if (style === tag.lastStyle) continue;
      tag.lastStyle = style;
      tag.element.style.visibility = isShown ? "visible" : "hidden";
      if (isShown) tag.element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  }
}

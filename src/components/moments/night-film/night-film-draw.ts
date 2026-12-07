// Draws one frame of the night film straight onto the page, sixty times a second, without
// React: it places the blueprint under the camera, grows the gold route the graduate has
// covered so far and moves their marker along it. Part of "your night in a minute".
// Owner: stream 4 (moments, sharing and offline).
import type { BlueprintCamera } from "@/components/blueprint/blueprint-camera";
import type { GroundPoint } from "@/contracts/data-files";
import { pathUpTo } from "./night-path";
import type { NightShot } from "./night-script";
import type { NightFrame } from "./night-timeline";

export interface StageParts {
  view: HTMLDivElement;
  tilt: HTMLDivElement;
  /** The blueprint drawing and the route drawn over it, each an svg with its world group. */
  layers: { svg: SVGSVGElement; world: SVGGElement }[];
  /** Two paths per shot: a soft glow under a sharp gold line. */
  routes: SVGPathElement[];
  walker: SVGGElement;
}

function pathData(points: GroundPoint[]): string {
  return points.length < 2 ? "" : `M${points.map(([x, y]) => `${x} ${y}`).join("L")}`;
}

export function placeCamera({ view, tilt, layers }: StageParts, camera: BlueprintCamera) {
  const scale = Math.min(view.clientWidth, view.clientHeight) / camera.span;
  for (const { svg, world } of layers) {
    const { clientWidth, clientHeight } = svg;
    world.setAttribute(
      "transform",
      `translate(${clientWidth / 2} ${clientHeight / 2}) scale(${scale}) translate(${-camera.x} ${-camera.y})`,
    );
    svg.style.setProperty("--u", String(1 / scale));
    svg.style.setProperty("--span", String(camera.span));
  }
  tilt.style.transform = `perspective(1100px) rotateX(${camera.tilt}deg) rotateZ(${camera.spin}deg)`;
}

/** How much of each shot's path is drawn: finished shots whole, the current one so far. */
export function walkedShare(shotIndex: number, frame: NightFrame): number {
  if (shotIndex < frame.shotIndex) return 1;
  return shotIndex === frame.shotIndex ? frame.walked : 0;
}

export function drawFrame(parts: StageParts, shots: NightShot[], frame: NightFrame) {
  placeCamera(parts, frame.camera);
  let walkerAt: GroundPoint | undefined = shots[0]?.path[0];
  shots.forEach((shot, index) => {
    const share = walkedShare(index, frame);
    const walked = share > 0 ? pathUpTo(shot.path, share) : [];
    const data = pathData(walked);
    parts.routes[index * 2]?.setAttribute("d", data);
    parts.routes[index * 2 + 1]?.setAttribute("d", data);
    if (share > 0) walkerAt = walked.at(-1);
  });
  if (walkerAt) {
    parts.walker.style.transform = `translate(${walkerAt[0]}px, ${walkerAt[1]}px) scale(var(--u))`;
  }
}

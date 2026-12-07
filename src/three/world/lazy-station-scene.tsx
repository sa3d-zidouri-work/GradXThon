// Wraps a station's 3D scene so its code (three.js and the scene itself) downloads and the
// scene mounts only when the station's map step comes within a screen of view. Until then an
// empty box of the same size holds the place. Once mounted it stays, so scrolling back and
// forth does not rebuild the 3D world. Feature 28 (device tiers). Owner: stream 5 (3D stadium and world).
"use client";

import { lazy, Suspense, useRef, type ComponentType } from "react";
import type { StationSceneProps } from "@/contracts/scene";
import { useOnScreen } from "./use-on-screen";

/** Start loading when the step is this close: one screen height ahead. */
const loadAheadMargin = "100% 0px";

export function lazyStationScene(
  load: () => Promise<ComponentType<StationSceneProps>>,
): ComponentType<StationSceneProps> {
  const Scene = lazy(() => load().then((scene) => ({ default: scene })));

  function StationSceneWhenNear(props: StationSceneProps) {
    const box = useRef<HTMLDivElement>(null);
    const isNear = useOnScreen(box, { margin: loadAheadMargin, once: true });
    return (
      <div ref={box} data-station-scene className="h-full w-full">
        {isNear && (
          <Suspense fallback={null}>
            <Scene {...props} />
          </Suspense>
        )}
      </div>
    );
  }
  return StationSceneWhenNear;
}

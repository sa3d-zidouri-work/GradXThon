// Wraps a station's 3D scene so its code (three.js and the scene itself) downloads and the
// scene mounts only when it comes within half a screen of view. Until then an
// empty box of the same size holds the place. Once mounted it stays, so scrolling back and
// forth does not rebuild the 3D world. Feature 28 (device tiers). Owner: stream 5 (3D stadium and world).
"use client";

import { lazy, Suspense, useRef, type ComponentType } from "react";
import type { StationSceneProps } from "@/contracts/scene";
import { useOnScreen } from "./use-on-screen";

/** Start loading when the scene is this close: half a screen height ahead. */
const loadAheadMargin = "50% 0px";

export function lazyStationScene(
  load: () => Promise<ComponentType<StationSceneProps>>,
): ComponentType<StationSceneProps> {
  const Scene = lazy(() => load().then((scene) => ({ default: scene })));

  function StationSceneWhenNear(props: StationSceneProps) {
    const box = useRef<HTMLDivElement>(null);
    const isNear = useOnScreen(box, { margin: loadAheadMargin, once: true });
    return (
      <div ref={box} className="h-full w-full" data-station-scene>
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

// The night film's picture in 3D: the live miniature KFUPM campus and stadium on ceremony
// night, with the camera flying the film's tested blueprint shots over it, the graduate's
// route growing in glowing gold and their marker carrying their first name. The film calls
// `draw` every frame, as with the flat blueprint stage, so the two are interchangeable.
// The canvas takes no taps or drags, so nothing pulls the camera off the film. While it plays
// it covers the page, so the 3D scenes under it rest; if the browser takes its 3D away, the
// film is told, to carry on in 2D.
// Part of "your night in a minute" in 3D (features 10, 14, 16, 18 to 24, 28). Owner: stream 4.
"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import type { BlueprintCamera } from "@/components/blueprint/blueprint-camera";
import type { BlueprintFocus } from "@/components/blueprint/blueprint-focus";
import type { DeviceTier } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { MiniatureCamera } from "@/three/miniature/MiniatureCamera";
import { MiniatureWorld } from "@/three/miniature/MiniatureWorld";
import { getCameraShot } from "@/three/world/camera-shots";
import { WhenContextLost } from "@/three/world/WhenContextLost";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { ceremonyNight } from "@/three/world/world-settings";
import { cameraWithin, metersPerPixel, type StagePlay } from "./night-film-3d";
import { NightFilmLens } from "./NightFilmLens";
import type { NightStageHandle } from "./NightFilmStage";
import { NightRoute3D } from "./NightRoute3D";
import type { NightShot } from "./night-script";
import { NightWalker3D } from "./NightWalker3D";

interface NightFilmStage3DProps {
  ref: Ref<NightStageHandle>;
  focus: BlueprintFocus;
  shots: NightShot[];
  walkerName: string;
  tier: Exclude<DeviceTier, "flat">;
  collegeCode: string;
  /** Reduced motion: the route's sparks and the marker's pulse hold still. */
  calm: boolean;
  /** The browser took the 3D away (a graphics chip reset). */
  onLost: () => void;
}

/**
 * Far enough to show the whole route on a tall phone, near enough that the miniature ground
 * still fills the view under the camera (the wide shots look down, so the sky stays behind).
 */
const farthestCameraMeters = 2600;

export function NightFilmStage3D(props: NightFilmStage3DProps) {
  const { ref, focus, shots, walkerName, tier, collegeCode, calm, onLost } = props;
  const data = useJourneyData();
  const opening = getCameraShot(data, "campus");
  const view = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const camera = useRef<BlueprintCamera | null>(null);
  const play = useRef<StagePlay | null>(null);

  useImperativeHandle(ref, () => ({
    draw(frame) {
      const box = view.current;
      if (!box) return;
      const { clientWidth: width, clientHeight: height } = box;
      const aspect = width / Math.max(1, height);
      const fitted = cameraWithin(frame.camera, aspect, opening.fov, farthestCameraMeters);
      camera.current = fitted.camera;
      play.current = {
        frame,
        distance: fitted.distance,
        metersPerPixel: metersPerPixel(fitted.camera.span, width, height),
      };
    },
  }));

  return (
    <div
      ref={view}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden [&_*]:pointer-events-none!"
    >
      <WorldCanvas shot={opening} tier={tier} lighting={ceremonyNight} coversPage>
        <WhenContextLost onLost={onLost} />
        <MiniatureWorld data={data} focus={focus} collegeCode={collegeCode} />
        <MiniatureCamera cameraRef={camera} />
        <NightFilmLens playRef={play} />
        <NightRoute3D shots={shots} playRef={play} calm={calm} />
        <NightWalker3D shots={shots} playRef={play} tagRef={tag} calm={calm} />
      </WorldCanvas>
      <div
        ref={tag}
        className="absolute top-0 left-0 rounded-full border border-gold/70 bg-brand-deep/90 px-3 py-1 text-[13px] font-bold whitespace-nowrap text-white opacity-0 shadow-[0_0_18px_rgb(245_197_66/0.5)] will-change-transform"
      >
        {walkerName}
      </div>
    </div>
  );
}

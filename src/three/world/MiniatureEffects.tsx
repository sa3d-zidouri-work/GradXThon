// The miniature-model look on the full tier: tilt-shift blur at the top and bottom of the
// frame (like a photo of a scale model), bloom so lamps and screens glow, and a soft vignette.
// Feature 17. Owner: stream 5 (3D stadium and world).
"use client";

import {
  Bloom,
  EffectComposer,
  TiltShift2,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

interface MiniatureEffectsProps {
  /** Seat views are life size, so they keep the bloom but drop the tilt-shift blur. */
  tiltShift: boolean;
}

export function MiniatureEffects({ tiltShift }: MiniatureEffectsProps) {
  return (
    <EffectComposer multisampling={4}>
      <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
      <TiltShift2 blur={tiltShift ? 0.18 : 0} taper={0.6} />
      <Vignette offset={0.3} darkness={0.55} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

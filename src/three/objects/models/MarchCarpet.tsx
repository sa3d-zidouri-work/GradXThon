// Station 10 (procession): you, in your dress and your college's satin, walking the magenta
// carpet the march follows, at the line's real walking pace, turning at each end. The
// organizers hand out no certificates at the ceremony; the march is the moment.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { getJourneyData } from "@/data";
import { walkingSpeed } from "@/engine/procession-route";
import { GownedFigure } from "@/three/figures/GownedFigure";
import { processionLook } from "@/three/procession/procession-look";
import { ClayMaterial } from "../materials";
import { useGraduateGender } from "../use-graduate-gender";
import { loopProgress, type ModelProps } from "./model-props";

/** The strip of carpet on the plinth, how far along it the graduate walks each way, and how
 *  much smaller than life the graduate is drawn (and walks) so the walk fits on the plinth. */
const carpet = { length: 2, width: 0.8 };
const walkReach = 0.6;
const walkerScale = 0.8;
/** Seconds the graduate stands at each end while turning around. */
const turnSeconds = 1.6;

/** Where along the carpet the graduate is, and which way they face, at `time` seconds. */
function walkAt(time: number, speed: number): { x: number; heading: number } {
  const walkSeconds = (walkReach * 2) / speed;
  const lap = 2 * (walkSeconds + turnSeconds);
  const t = loopProgress(time, lap) * lap;
  const right = Math.PI / 2;
  if (t < walkSeconds) return { x: -walkReach + t * speed, heading: right };
  if (t < walkSeconds + turnSeconds) {
    return { x: walkReach, heading: right + Math.PI * easeInOut((t - walkSeconds) / turnSeconds) };
  }
  const back = t - walkSeconds - turnSeconds;
  if (back < walkSeconds) return { x: walkReach - back * speed, heading: -right };
  return {
    x: -walkReach,
    heading: -right + Math.PI * easeInOut((back - walkSeconds) / turnSeconds),
  };
}

const easeInOut = (progress: number) => 0.5 - Math.cos(progress * Math.PI) / 2;

export function MarchCarpet({ accent }: ModelProps) {
  const gender = useGraduateGender();
  const walkerRef = useRef<Group>(null);
  const speed = walkingSpeed(getJourneyData().procession) * walkerScale;
  useFrame(({ clock }) => {
    const walker = walkerRef.current;
    if (!walker) return;
    const { x, heading } = walkAt(clock.elapsedTime, speed);
    walker.position.x = x;
    walker.rotation.y = heading;
  });

  return (
    <group>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[carpet.length, 0.02, carpet.width]} />
        <ClayMaterial color={processionLook.carpetColor} />
      </mesh>
      <group
        ref={walkerRef}
        position={[-walkReach, 0.02, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={walkerScale}
      >
        <GownedFigure color={accent} variant={gender} />
      </group>
    </group>
  );
}

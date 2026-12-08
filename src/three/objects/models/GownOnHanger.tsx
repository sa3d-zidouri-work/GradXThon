// Station 3 (gown pickup): your graduation dress on a gold hanger, swinging softly. Men see the
// black bisht with the college satin over the shoulders and down the outer sleeves; women see
// the black gown with the satin V collar (gown-satin.tsx). Both carry the gold crest on the
// wearer's right chest. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Vector2, type Group } from "three";
import type { Gender } from "@/contracts/domain";
import { ClayMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import { useGraduateGender } from "../use-graduate-gender";
import {
  ChestCrest,
  FrontOpeningTrim,
  ShoulderSatin,
  SleeveSatin,
  sleeve,
  VCollar,
} from "./gown-satin";
import type { ModelProps } from "./model-props";

const hookHeight = 1.72;

/** The dress's outline from the shoulders down to the hem, turned around its middle. */
const gownOutline: [number, number][] = [
  [0.1, 1.42],
  [0.28, 1.36],
  [0.34, 1.12],
  [0.42, 0.62],
  [0.55, 0.12],
  [0.57, 0.06],
];

const sides = [-1, 1] as const;

export function GownOnHanger({ accent }: ModelProps) {
  const gender = useGraduateGender();
  const swingRef = useRef<Group>(null);
  const outline = useMemo(() => gownOutline.map(([radius, y]) => new Vector2(radius, y)), []);
  useFrame(({ clock }) => {
    if (swingRef.current) swingRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.1) * 0.06;
  });

  return (
    <group ref={swingRef} position={[0, hookHeight, 0]}>
      <group position={[0, -hookHeight, 0]}>
        <Hanger />
        <mesh>
          <latheGeometry args={[outline, 40]} />
          <ClayMaterial color={objectPalette.gown} />
        </mesh>
        {sides.map((side) => (
          <mesh
            key={side}
            position={[side * sleeve.x, sleeve.y, 0]}
            rotation={[0, 0, side * sleeve.tilt]}
          >
            <cylinderGeometry args={[sleeve.topRadius, sleeve.cuffRadius, sleeve.length, 16]} />
            <ClayMaterial color={objectPalette.gown} />
          </mesh>
        ))}
        <CollegeSatin gender={gender} accent={accent} outline={outline} />
        <ChestCrest />
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.565, 0.015, 8, 48]} />
          <GoldMaterial />
        </mesh>
      </group>
    </group>
  );
}

function CollegeSatin({
  gender,
  accent,
  outline,
}: {
  gender: Gender;
  accent: string;
  outline: Vector2[];
}) {
  if (gender === "female") return <VCollar accent={accent} />;
  return (
    <>
      {sides.map((side) => (
        <group key={side}>
          <ShoulderSatin side={side} accent={accent} />
          <SleeveSatin side={side} accent={accent} />
        </group>
      ))}
      <FrontOpeningTrim outline={outline} />
    </>
  );
}

function Hanger() {
  return (
    <>
      <mesh position={[0, hookHeight - 0.08, 0]} rotation={[0, 0, Math.PI * 0.3]}>
        <torusGeometry args={[0.09, 0.018, 8, 24, Math.PI * 1.4]} />
        <GoldMaterial />
      </mesh>
      {sides.map((side) => (
        <mesh key={side} position={[side * 0.25, 1.52, 0]} rotation={[0, 0, side * 1.16]}>
          <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
          <GoldMaterial />
        </mesh>
      ))}
    </>
  );
}

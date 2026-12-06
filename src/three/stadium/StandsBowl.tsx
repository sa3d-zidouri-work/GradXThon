// The oval bowl of stands around the track, with "KFUPM" spelled in light seats on the north
// straight. Guests sit here, so a tap on the stands reports the spot for a seat view.
// Feature 11 (and 12). Owner: stream 5 (3D stadium and world).
"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { DoubleSide, type Vector3 } from "three";
import { ovalPartPoints, ovalParts } from "./oval-path";
import { makeSeatLettersTexture } from "./seat-letters-texture";
import { halfStraight, palette, seatLetters, stands } from "./stadium-shape";
import { bankProfile, steppedProfile, sweepProfile } from "./stand-geometry";

interface StandsBowlProps {
  /** Called with the tapped point when someone taps the stands (not after a drag). */
  onStandTap?: (point: Vector3) => void;
}

const rowsProfile = steppedProfile(stands);
const bank = bankProfile(stands);
/** Texture v of the top of the front wall; the rows run from there to v = 1. */
const firstRowV = 1 / (rowsProfile.length - 1);

export function StandsBowl({ onStandTap }: StandsBowlProps) {
  const geometries = useMemo(
    () =>
      ovalParts.map((part) => {
        const path = ovalPartPoints(part, halfStraight, stands.frontRadius, 32);
        return { part, rows: sweepProfile(path, rowsProfile), bank: sweepProfile(path, bank) };
      }),
    [],
  );
  const lettersTexture = useMemo(() => makeLettersTexture(), []);

  useEffect(
    () => () => {
      geometries.forEach(({ rows, bank }) => {
        rows.dispose();
        bank.dispose();
      });
      lettersTexture.dispose();
    },
    [geometries, lettersTexture],
  );

  const handleTap = (event: ThreeEvent<MouseEvent>) => {
    if (!onStandTap || event.delta > 6) return;
    event.stopPropagation();
    onStandTap(event.point);
  };

  return (
    <group onClick={handleTap}>
      {geometries.map(({ part, rows, bank }) => (
        <group key={part}>
          <mesh geometry={rows} receiveShadow>
            <meshStandardMaterial
              color={part === "north" ? "#ffffff" : palette.seat}
              map={part === "north" ? lettersTexture : null}
              roughness={0.85}
              flatShading
              side={DoubleSide}
            />
          </mesh>
          <mesh geometry={bank} receiveShadow>
            <meshStandardMaterial
              color={palette.bank}
              roughness={1}
              flatShading
              side={DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function makeLettersTexture() {
  const toU = (x: number) => (x + halfStraight) / (2 * halfStraight);
  return makeSeatLettersTexture({
    word: seatLetters.word,
    seatColor: palette.seat,
    letterColor: palette.seatLetter,
    uStart: toU(-seatLetters.halfLength),
    uEnd: toU(seatLetters.halfLength),
    vStart: firstRowV,
    vEnd: 1,
  });
}

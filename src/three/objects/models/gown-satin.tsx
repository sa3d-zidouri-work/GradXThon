// The college satin and gold of the KFUPM graduation dress, as the team's photos show it.
// Men: the satin is part of the bisht itself, over the top of each shoulder and down the outer
// sleeve to the cuff, edged in gold, with gold along the front opening. Women: a separate
// scarf-like satin collar meeting in a V. Both wear the gold crest on the wearer's right chest.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useMemo } from "react";
import { Quaternion, Vector2, Vector3 } from "three";
import { ClayMaterial, GoldMaterial } from "../materials";

/** A sleeve as GownOnHanger draws it: a cone tilted outward from the shoulder. */
export const sleeve = {
  x: 0.42,
  y: 1.05,
  tilt: 0.45,
  topRadius: 0.08,
  cuffRadius: 0.17,
  length: 0.72,
};

/** Width of the satin band around the sleeve, in radians of the sleeve's turn. It runs down the
 *  front of the outer side, where the photos show it from the front. */
const bandWidth = 1.3;
/** How far the band's middle turns from the sleeve's outer side toward the front. */
const bandFrontTurn = 0.55;
/** How much wider the gold underneath is, so it shows as a thin edge on both sides. */
const trimWidth = 0.14;

/** The satin band and its gold edges down the outer side of one sleeve, ending in a gold cuff. */
export function SleeveSatin({ side, accent }: { side: 1 | -1; accent: string }) {
  const outward = side === 1 ? Math.PI / 2 - bandFrontTurn : (Math.PI * 3) / 2 + bandFrontTurn;
  const { topRadius, cuffRadius, length } = sleeve;
  return (
    <group position={[side * sleeve.x, sleeve.y, 0]} rotation={[0, 0, side * sleeve.tilt]}>
      <mesh>
        <cylinderGeometry
          args={[
            topRadius + 0.004,
            cuffRadius + 0.004,
            length,
            16,
            1,
            true,
            outward - (bandWidth + trimWidth) / 2,
            bandWidth + trimWidth,
          ]}
        />
        <GoldMaterial />
      </mesh>
      <mesh>
        <cylinderGeometry
          args={[
            topRadius + 0.008,
            cuffRadius + 0.008,
            length,
            16,
            1,
            true,
            outward - bandWidth / 2,
            bandWidth,
          ]}
        />
        <ClayMaterial color={accent} />
      </mesh>
      <mesh position={[0, -length / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[cuffRadius + 0.006, 0.012, 6, 32]} />
        <GoldMaterial />
      </mesh>
    </group>
  );
}

/** The satin over the top of one shoulder, from the neck to the sleeve. */
export function ShoulderSatin({ side, accent }: { side: 1 | -1; accent: string }) {
  return (
    <group position={[side * 0.19, 1.405, 0.02]} rotation={[0, 0, -side * 0.3]}>
      <mesh position={[0, -0.006, 0]}>
        <boxGeometry args={[0.24, 0.03, 0.3]} />
        <GoldMaterial />
      </mesh>
      <mesh>
        <boxGeometry args={[0.24, 0.034, 0.26]} />
        <ClayMaterial color={accent} />
      </mesh>
    </group>
  );
}

/** Thin gold lines down both edges of the bisht's front opening, following the gown's outline. */
export function FrontOpeningTrim({ outline }: { outline: Vector2[] }) {
  const raised = useMemo(
    () => outline.map((point) => new Vector2(point.x + 0.004, point.y)),
    [outline],
  );
  return (
    <>
      {[-1, 1].map((side) => (
        <mesh key={side}>
          <latheGeometry args={[raised, 2, side * 0.06 - 0.02, 0.04]} />
          <GoldMaterial />
        </mesh>
      ))}
    </>
  );
}

/** A flat strip of satin from `from` to `to`, lying on the gown's front. */
function CollarStrip({ from, to, accent }: { from: Vector3; to: Vector3; accent: string }) {
  const { middle, length, turn } = useMemo(() => {
    const along = to.clone().sub(from);
    return {
      middle: from.clone().add(to).multiplyScalar(0.5),
      length: along.length(),
      turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along.normalize()),
    };
  }, [from, to]);
  return (
    <mesh position={middle} quaternion={turn}>
      <boxGeometry args={[0.1, length, 0.016]} />
      <ClayMaterial color={accent} />
    </mesh>
  );
}

const collarPoint = new Vector3(0, 1.02, 0.4);
const collarShoulders = [new Vector3(-0.2, 1.4, 0.16), new Vector3(0.2, 1.4, 0.16)];

/** The women's satin collar: around the back of the neck and down to a V on the chest. */
export function VCollar({ accent }: { accent: string }) {
  return (
    <group>
      <mesh position={[0, 1.41, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.17, 0.035, 8, 32, Math.PI]} />
        <ClayMaterial color={accent} />
      </mesh>
      {collarShoulders.map((shoulder) => (
        <CollarStrip key={shoulder.x} from={shoulder} to={collarPoint} accent={accent} />
      ))}
    </group>
  );
}

/** The gold crest on the wearer's right chest: the viewer's left, since the gown faces +z. */
export function ChestCrest() {
  return (
    <group position={[-0.14, 1.22, 0]} rotation={[0, -0.46, 0]}>
      <mesh position={[0, 0, 0.315]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.012, 8]} />
        <GoldMaterial />
      </mesh>
    </group>
  );
}

// A rolled certificate tied with a ribbon in the college color, held by a graduate who has
// crossed the stage. Feature 10 (your moment on the stage). Owner: stream 6.
"use client";

import type { Ref } from "react";
import type { Group } from "three";
import { figureLook } from "./figure-look";

interface CertificateProps {
  ref?: Ref<Group>;
  ribbonColor: string;
}

export function Certificate({ ref, ribbonColor }: CertificateProps) {
  return (
    <group ref={ref} position={[0, 1.05, 0.32]} rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.04, 0.04, 0.36, 10]} />
        <meshStandardMaterial color={figureLook.certificate} roughness={0.6} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.045, 0.012, 6, 12]} />
        <meshStandardMaterial color={ribbonColor} emissive={ribbonColor} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

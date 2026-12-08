// Station 3 (gown pickup): you, in the dress you are about to collect. On capable devices the
// detailed 3D graduate (man or woman, in your college's satin) stands on the plinth; elsewhere,
// and until its file has loaded, the dress hangs on a gold hanger instead.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { Suspense } from "react";
import { useDeviceTier } from "@/three/world/device-tier";
import { GraduateModel } from "../graduate-model/GraduateModel";
import { useGraduateGender } from "../use-graduate-gender";
import { GownOnHanger } from "./GownOnHanger";
import type { ModelProps } from "./model-props";

export function GraduateInGown({ accent }: ModelProps) {
  const gender = useGraduateGender();
  const tier = useDeviceTier();
  const hanger = <GownOnHanger accent={accent} />;
  if (tier !== "full") return hanger;
  return (
    <Suspense fallback={hanger}>
      <GraduateModel gender={gender} accent={accent} fallback={hanger} />
    </Suspense>
  );
}

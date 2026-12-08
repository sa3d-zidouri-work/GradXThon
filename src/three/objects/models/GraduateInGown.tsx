// Station 3 (gown pickup): you, in the dress you are about to collect. On capable devices the
// detailed 3D graduate (man or woman, in your college's satin) stands on the plinth once its
// files are added; elsewhere, and until a file has loaded, the dress hangs on a gold hanger.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { Suspense } from "react";
import { useDeviceTier } from "@/three/world/device-tier";
import { graduateModelFiles } from "../graduate-model/graduate-model-files";
import { GraduateModel } from "../graduate-model/GraduateModel";
import { useGraduateGender } from "../use-graduate-gender";
import { GownOnHanger } from "./GownOnHanger";
import type { ModelProps } from "./model-props";

export function GraduateInGown({ accent }: ModelProps) {
  const gender = useGraduateGender();
  const tier = useDeviceTier();
  const hanger = <GownOnHanger accent={accent} />;
  const file = graduateModelFiles[gender];
  if (tier !== "full" || !file) return hanger;
  return (
    <Suspense fallback={hanger}>
      <GraduateModel file={file} accent={accent} fallback={hanger} />
    </Suspense>
  );
}

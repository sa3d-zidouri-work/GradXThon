// One detailed 3D graduate on the card's plinth: the man in the bisht or the woman in the gown,
// mirrored so the crest sits on the wearer's right chest, with the satin repainted in the
// graduate's college color. Suspends while the file loads; draws `fallback` if it is missing.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { use, useEffect, useMemo, type ReactNode } from "react";
import { Box3, Color, type Material, Mesh, type Object3D } from "three";
import type { Gender } from "@/contracts/domain";
import { fitModel } from "./fit-model";
import { graduateModelFiles, graduateModelLook, type SatinKind } from "./graduate-model-files";
import { loadGraduateModel } from "./load-graduate-model";
import { recolorSatin } from "./satin-recolor";

interface GraduateModelProps {
  gender: Gender;
  accent: string;
  fallback: ReactNode;
}

export function GraduateModel({ gender, accent, fallback }: GraduateModelProps) {
  const file = graduateModelFiles[gender];
  const scene = use(loadGraduateModel(file.url));
  if (!scene) return fallback;
  return <FittedGraduate scene={scene} satin={file.satin} accent={accent} />;
}

interface FittedGraduateProps {
  scene: Object3D;
  satin: SatinKind;
  accent: string;
}

function FittedGraduate({ scene, satin, accent }: FittedGraduateProps) {
  const { model, fit, materials } = useMemo(
    () => paintedCopy(scene, satin, accent),
    [scene, satin, accent],
  );
  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);

  return (
    <group scale={fit.scale} position={fit.position}>
      <primitive object={model} />
    </group>
  );
}

/** A copy of the loaded scene with its own materials, so each card can wear its own color. */
function paintedCopy(scene: Object3D, satin: SatinKind, accent: string) {
  const satinColor = { value: new Color(accent) };
  const model = scene.clone(true);
  const materials: Material[] = [];
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const own = (Array.isArray(part.material) ? part.material : [part.material]).map(
      (material: Material) => {
        const copy = material.clone();
        recolorSatin(copy, satin, satinColor);
        materials.push(copy);
        return copy;
      },
    );
    part.material = Array.isArray(part.material) ? own : own[0];
  });
  const box = new Box3().setFromObject(model);
  const fit = fitModel(
    { min: box.min.toArray(), max: box.max.toArray() },
    graduateModelLook.height,
    graduateModelLook.mirrored,
  );
  return { model, fit, materials };
}

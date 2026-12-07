// The button that takes the stadium apart into its parts and puts it back together, shown
// under the seating station's 3D stadium. It first returns to the overview, where every part
// is in sight, and leaves the model whole when the scene closes.
// Part of "the stadium as a living model". Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect } from "react";
import { useStadiumView } from "@/three/stadium/stadium-view-store";
import { useLivingModel } from "./living-model-store";

export const livingModelText = { apart: "فكّ الاستاد قطعة قطعة", together: "ركّب الاستاد من جديد" };

export function LivingModelButton({ className }: { className: string }) {
  const isApart = useLivingModel((state) => state.isApart);
  const setApart = useLivingModel((state) => state.setApart);
  const showOverview = useStadiumView((state) => state.showOverview);
  useEffect(() => () => useLivingModel.getState().setApart(false), []);

  const toggle = () => {
    if (!isApart) showOverview();
    setApart(!isApart);
  };
  return (
    <button type="button" className={className} aria-pressed={isApart} onClick={toggle}>
      {isApart ? livingModelText.together : livingModelText.apart}
    </button>
  );
}

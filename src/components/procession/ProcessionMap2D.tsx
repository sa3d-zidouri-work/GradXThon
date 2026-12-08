// The procession as a 2D map from above, for phones without 3D: the field, the stage and
// the route, every graduate as a dot in their college color, and you as a gold dot. It
// follows the same clock and timeline as the 3D scene. Stage on the left (west), north up,
// like the organizers' route image. Its label is in Arabic or English.
// Features 10 and 28 (device tiers). Owner: stream 6.
"use client";

import { useEffect, useRef } from "react";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { useT } from "@/i18n/use-t";
import { figureLook } from "@/three/figures/figure-look";
import { createFigurePose } from "@/three/figures/figure-pose";
import { yourWalker } from "@/three/procession/procession-actions";
import { useProcessionClock } from "@/three/procession/procession-clock";
import type { ProcessionPlan } from "@/three/procession/procession-plan";

interface ProcessionMap2DProps {
  plan: ProcessionPlan;
  seating: SeatingLayoutFile;
}

const margin = 8;
const pose = createFigurePose();

function drawMap(canvas: HTMLCanvasElement, plan: ProcessionPlan, seating: SeatingLayoutFile) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = window.devicePixelRatio || 1;
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== width * ratio) canvas.width = width * ratio;
  if (canvas.height !== height * ratio) canvas.height = height * ratio;

  const { field, stage } = seating;
  const spanX = Math.max(field.length, 2 * Math.abs(stage.center[0]) + stage.depth) + margin * 2;
  const spanZ = field.width + margin * 2 + 16;
  const scale = Math.min(width / spanX, height / spanZ) * ratio;
  const toScreen = (x: number, z: number): [number, number] => [
    canvas.width / 2 + x * scale,
    canvas.height / 2 + z * scale,
  ];
  const rect = (centerX: number, centerZ: number, sizeX: number, sizeZ: number) => {
    const [left, top] = toScreen(centerX - sizeX / 2, centerZ - sizeZ / 2);
    context.fillRect(left, top, sizeX * scale, sizeZ * scale);
  };
  const dot = (x: number, z: number, radius: number) => {
    const [left, top] = toScreen(x, z);
    context.beginPath();
    context.arc(left, top, radius * ratio, 0, Math.PI * 2);
    context.fill();
  };

  context.fillStyle = "#0b1020";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#1f4d2c";
  rect(0, 0, field.length, field.width);
  context.fillStyle = "#e8e2d0";
  rect(stage.center[0], stage.center[1], stage.depth, stage.width);

  context.strokeStyle = "#6b46c1";
  context.lineWidth = 3 * ratio;
  context.beginPath();
  for (let along = 0; along <= plan.route.length; along += 2) {
    const point = plan.route.pointAt(along);
    context.lineTo(...toScreen(point.x, point.z));
  }
  context.stroke();

  const time = useProcessionClock.getState().time;
  for (const walker of plan.walkers) {
    plan.timeline.poseAt(walker, time, pose);
    if (!pose.visible) continue;
    context.fillStyle = walker.color;
    dot(pose.x, pose.z, pose.seated ? 0.8 : 1.6);
  }
  const you = yourWalker(plan);
  if (you) {
    plan.timeline.poseAt(you, time, pose);
    if (!pose.visible) return;
    context.fillStyle = figureLook.highlight;
    dot(pose.x, pose.z, 4);
  }
}

export function ProcessionMap2D({ plan, seating }: ProcessionMap2DProps) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      if (canvas.current) drawMap(canvas.current, plan, seating);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [plan, seating]);

  return (
    <canvas
      ref={canvas}
      className="h-full w-full"
      role="img"
      aria-label={t("procession.mapLabel")}
    />
  );
}

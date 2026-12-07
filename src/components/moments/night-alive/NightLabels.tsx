// The living night's name tags over the canvas: two page layers (far tags for the campus,
// near tags around the stadium) pinned to their places by the campus label board (stream 7),
// and the piece inside the canvas that moves them each frame, keeps them clear of the screen
// edges and the HUD, and swaps the layers as the camera climbs or comes down.
// Part of "the whole night, alive" (feature 16).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { LabelBoard } from "@/three/campus/label-board";
import { cameraDistance } from "./camera-distance";
import { keepTagsInView } from "./label-safe-area";
import type { NightLabel } from "./night-labels";

interface NightLabelLayerProps {
  labels: NightLabel[];
  board: LabelBoard;
  layerRef: RefObject<HTMLDivElement | null>;
}

export function NightLabelLayer({ labels, board, layerRef }: NightLabelLayerProps) {
  return (
    <div
      ref={layerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500"
    >
      {labels.map((label) => (
        <span
          key={label.id}
          dir="rtl"
          data-yours={label.isYours ? "" : undefined}
          ref={(element) => (element ? board.attach(label.id, element, label.at) : undefined)}
          style={{ visibility: "hidden" }}
          className={`absolute top-0 left-0 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap shadow-[0_0_14px_rgb(0_0_0/0.5)] backdrop-blur ${
            label.isYours
              ? "bg-gold text-on-brand"
              : "border border-white/25 bg-[#071030]/75 text-white/90"
          }`}
        >
          {label.text}
        </span>
      ))}
    </div>
  );
}

interface NightLabelTrackerProps {
  far: { board: LabelBoard; layer: RefObject<HTMLDivElement | null> };
  near: { board: LabelBoard; layer: RefObject<HTMLDivElement | null> };
}

/** Near tags show below this camera distance, far tags above it (meters). */
const nearUntil = 800;

export function NightLabelTracker({ far, near }: NightLabelTrackerProps) {
  useFrame(({ camera, controls, size }) => {
    camera.updateMatrixWorld();
    const isNear = cameraDistance(camera, controls) < nearUntil;
    for (const [layer, shown] of [
      [near, isNear],
      [far, !isNear],
    ] as const) {
      const element = layer.layer.current;
      if (element) element.style.opacity = shown ? "1" : "0";
      if (!shown) continue;
      layer.board.place(camera, size.width, size.height);
      if (element) keepTagsInView(element);
    }
  });
  return null;
}

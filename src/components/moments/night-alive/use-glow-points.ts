// A cloud of soft glowing lights that a scene moves every frame: one per group of people or
// per bus, each with its own color and brightness, drawn in a single call and sized for the
// camera's height so the crowd reads from over the whole campus and down at the gates.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  type Color,
  Points,
  PointsMaterial,
} from "three";
import { makeGlowTexture } from "../effects/glow-texture";

/** Hidden lights wait far under the ground. */
const hiddenDepth = -500;

export class GlowCloud {
  readonly points: Points;
  private readonly positions: BufferAttribute;
  private readonly colors: BufferAttribute;
  private readonly material: PointsMaterial;

  constructor(count: number) {
    this.positions = new BufferAttribute(new Float32Array(count * 3).fill(hiddenDepth), 3);
    this.colors = new BufferAttribute(new Float32Array(count * 3), 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", this.positions);
    geometry.setAttribute("color", this.colors);
    this.material = new PointsMaterial({
      map: makeGlowTexture(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    });
    this.points = new Points(geometry, this.material);
    this.points.frustumCulled = false;
  }

  place(index: number, x: number, y: number, z: number, color: Color, brightness: number) {
    this.positions.setXYZ(index, x, y, z);
    this.colors.setXYZ(index, color.r * brightness, color.g * brightness, color.b * brightness);
  }

  hide(index: number) {
    this.positions.setXYZ(index, 0, hiddenDepth, 0);
  }

  /** Sends this frame's lights to the screen, each `size` meters across. */
  commit(size: number) {
    this.material.size = size;
    this.positions.needsUpdate = true;
    this.colors.needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    this.material.map?.dispose();
    this.material.dispose();
  }
}

export function useGlowPoints(count: number): GlowCloud {
  const cloud = useMemo(() => new GlowCloud(count), [count]);
  useEffect(() => () => cloud.dispose(), [cloud]);
  return cloud;
}
